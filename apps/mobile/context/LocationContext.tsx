import { fetchLocationByIP, type UserLocation } from '@muslim-zone/core';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { getGPSLocation } from '@/lib/get-gps-location';
import {
  clearManualLocation as storageClearManualLocation,
  getCachedAutoLocation,
  getSavedLocationMode,
  getSavedManualLocation,
  saveCachedAutoLocation,
  saveLocationMode,
  saveManualLocation as storageSaveManualLocation,
  type LocationMode,
} from '@/lib/location-storage';
import { schedulePrayerNotifications } from '@/utils/notifications';

const GPS_TIMEOUT_MS = 12_000;

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage: string,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMessage));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

const resolveAutoLocation = async (): Promise<UserLocation> => {
  try {
    return await withTimeout(
      getGPSLocation(),
      GPS_TIMEOUT_MS,
      'GPS location request timed out',
    );
  } catch (error) {
    console.log(
      '[Location] GPS failed or timed out. Using IP fallback:',
      error,
    );

    return await fetchLocationByIP();
  }
};

interface LocationContextType {
  mode: LocationMode;
  manualLocation: UserLocation | null;
  autoLocation: UserLocation | null;
  activeLocation: UserLocation | undefined;
  isManual: boolean;
  isStorageReady: boolean;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  automaticFallbackUsed: boolean;
  setMode: (mode: LocationMode) => Promise<void>;
  selectManualLocation: (location: UserLocation) => Promise<void>;
  clearManualLocation: () => Promise<void>;
  refetchAutoLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(
  undefined,
);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<LocationMode>('automatic');
  const [manualLocation, setManualLocationState] =
    useState<UserLocation | null>(null);
  const [autoLocation, setAutoLocationState] = useState<UserLocation | null>(
    null,
  );
  const [isStorageReady, setIsStorageReady] = useState(false);
  const [isFetchingAuto, setIsFetchingAuto] = useState(false);
  const [autoError, setAutoError] = useState<Error | null>(null);

  const isFetchingRef = useRef(false);

  const fetchAutoLocation = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsFetchingAuto(true);
    setAutoError(null);

    try {
      const location = await resolveAutoLocation();
      setAutoLocationState(location);
      await saveCachedAutoLocation(location);
    } catch (error) {
      console.error('[Location] Failed to resolve auto location:', error);
      setAutoError(
        error instanceof Error
          ? error
          : new Error('Unable to resolve location'),
      );
    } finally {
      setIsFetchingAuto(false);
      isFetchingRef.current = false;
    }
  }, []);

  // Initialize from AsyncStorage on app open
  useEffect(() => {
    let isMounted = true;

    async function initializeLocation() {
      try {
        const [savedMode, savedManual, cachedAuto] = await Promise.all([
          getSavedLocationMode(),
          getSavedManualLocation(),
          getCachedAutoLocation(),
        ]);

        if (!isMounted) return;

        setModeState(savedMode);
        setManualLocationState(savedManual);

        if (cachedAuto) {
          setAutoLocationState(cachedAuto);
        }

        setIsStorageReady(true);

        // Fetch fresh automatic location if in auto mode or if no cache exists
        if (savedMode === 'automatic' || !cachedAuto) {
          void fetchAutoLocation();
        }
      } catch (error) {
        console.error('[Location] Initialization error:', error);
        if (isMounted) {
          setIsStorageReady(true);
          void fetchAutoLocation();
        }
      }
    }

    void initializeLocation();

    return () => {
      isMounted = false;
    };
  }, [fetchAutoLocation]);

  const setMode = useCallback(
    async (nextMode: LocationMode) => {
      setModeState(nextMode);
      await saveLocationMode(nextMode);

      if (nextMode === 'automatic') {
        if (!autoLocation) {
          await fetchAutoLocation();
        } else {
          // Re-schedule notifications with auto location
          await schedulePrayerNotifications(
            autoLocation.latitude,
            autoLocation.longitude,
          );
        }
      } else if (nextMode === 'manual' && manualLocation) {
        await schedulePrayerNotifications(
          manualLocation.latitude,
          manualLocation.longitude,
        );
      }
    },
    [autoLocation, fetchAutoLocation, manualLocation],
  );

  const selectManualLocation = useCallback(
    async (location: UserLocation) => {
      setManualLocationState(location);
      setModeState('manual');

      await Promise.all([
        storageSaveManualLocation(location),
        saveLocationMode('manual'),
      ]);

      await schedulePrayerNotifications(
        location.latitude,
        location.longitude,
      );
    },
    [],
  );

  const clearManualLocation = useCallback(async () => {
    setManualLocationState(null);
    setModeState('automatic');

    await Promise.all([
      storageClearManualLocation(),
      saveLocationMode('automatic'),
    ]);

    if (autoLocation) {
      await schedulePrayerNotifications(
        autoLocation.latitude,
        autoLocation.longitude,
      );
    } else {
      await fetchAutoLocation();
    }
  }, [autoLocation, fetchAutoLocation]);

  const isManual = mode === 'manual' && manualLocation !== null;
  const activeLocation = isManual ? manualLocation : (autoLocation ?? undefined);

  // App is loading location if storage hasn't loaded yet,
  // or if in automatic mode and we don't have any cached or fresh auto location yet
  const isLoading =
    !isStorageReady || (mode === 'automatic' && !activeLocation);

  const automaticFallbackUsed =
    !isManual && activeLocation?.source === 'ip';

  const contextValue = useMemo<LocationContextType>(
    () => ({
      mode,
      manualLocation,
      autoLocation,
      activeLocation,
      isManual,
      isStorageReady,
      isLoading,
      isFetching: isFetchingAuto,
      error: autoError,
      automaticFallbackUsed,
      setMode,
      selectManualLocation,
      clearManualLocation,
      refetchAutoLocation: fetchAutoLocation,
    }),
    [
      mode,
      manualLocation,
      autoLocation,
      activeLocation,
      isManual,
      isStorageReady,
      isLoading,
      isFetchingAuto,
      autoError,
      automaticFallbackUsed,
      setMode,
      selectManualLocation,
      clearManualLocation,
      fetchAutoLocation,
    ],
  );

  return (
    <LocationContext.Provider value={contextValue}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error(
      'useLocationContext must be used within a LocationProvider',
    );
  }
  return context;
}
