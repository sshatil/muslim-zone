import { useLocationContext } from '@/context/LocationContext';

export const useLocation = () => {
  const {
    activeLocation,
    isLoading,
    isFetching,
    error,
    mode,
    isManual,
    manualLocation,
    autoLocation,
    recentLocations,
    automaticFallbackUsed,
    setMode,
    selectManualLocation,
    removeRecentLocation,
    clearRecentLocations,
    clearManualLocation,
    refetchAutoLocation,
  } = useLocationContext();

  return {
    data: activeLocation,
    isLoading,
    isFetching,
    error,
    mode,
    isManual,
    manualLocation,
    autoLocation,
    recentLocations,
    automaticFallbackUsed,
    setMode,
    selectManualLocation,
    removeRecentLocation,
    clearRecentLocations,
    clearManualLocation,
    refetch: refetchAutoLocation,
  };
};
