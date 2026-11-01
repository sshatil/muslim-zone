import type { UserLocation } from '@muslim-zone/core';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LocationMode = 'automatic' | 'manual';

export const LOCATION_MODE_KEY = 'muslim-zone-location-mode';
export const MANUAL_LOCATION_KEY = 'muslim-zone-manual-location';
export const CACHED_AUTO_LOCATION_KEY = 'muslim-zone-cached-auto-location';
export const RECENT_LOCATIONS_KEY = 'muslim-zone-recent-locations';
export const MAX_RECENT_LOCATIONS = 5;

export function areLocationsEqual(
  a?: UserLocation | null,
  b?: UserLocation | null,
): boolean {
  if (!a || !b) return false;

  if (
    a.city &&
    b.city &&
    a.city.trim().toLowerCase() === b.city.trim().toLowerCase() &&
    a.country?.trim().toLowerCase() === b.country?.trim().toLowerCase()
  ) {
    return true;
  }

  return (
    Math.abs(a.latitude - b.latitude) < 0.05 &&
    Math.abs(a.longitude - b.longitude) < 0.05
  );
}

function isValidLocation(value: unknown): value is UserLocation {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const location = value as Partial<UserLocation>;

  return (
    typeof location.latitude === 'number' &&
    Number.isFinite(location.latitude) &&
    typeof location.longitude === 'number' &&
    Number.isFinite(location.longitude)
  );
}

export async function getSavedLocationMode(): Promise<LocationMode> {
  try {
    const value = await AsyncStorage.getItem(LOCATION_MODE_KEY);
    if (value === 'automatic' || value === 'manual') {
      return value;
    }
  } catch (error) {
    console.error('Failed to get location mode from storage:', error);
  }
  return 'automatic';
}

export async function saveLocationMode(mode: LocationMode): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCATION_MODE_KEY, mode);
  } catch (error) {
    console.error('Failed to save location mode to storage:', error);
  }
}

export async function getSavedManualLocation(): Promise<UserLocation | null> {
  try {
    const raw = await AsyncStorage.getItem(MANUAL_LOCATION_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (isValidLocation(parsed) && parsed.source === 'manual') {
      return parsed;
    }

    await AsyncStorage.removeItem(MANUAL_LOCATION_KEY);
    return null;
  } catch (error) {
    console.error('Failed to get manual location from storage:', error);
    return null;
  }
}

export async function saveManualLocation(
  location: UserLocation,
): Promise<void> {
  if (location.source !== 'manual') {
    throw new Error('Only manual locations can be saved as a manual location.');
  }

  try {
    await AsyncStorage.setItem(MANUAL_LOCATION_KEY, JSON.stringify(location));
  } catch (error) {
    console.error('Failed to save manual location to storage:', error);
  }
}

export async function clearManualLocation(): Promise<void> {
  try {
    await AsyncStorage.removeItem(MANUAL_LOCATION_KEY);
  } catch (error) {
    console.error('Failed to clear manual location from storage:', error);
  }
}

export async function getCachedAutoLocation(): Promise<UserLocation | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHED_AUTO_LOCATION_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (isValidLocation(parsed)) {
      return parsed;
    }

    await AsyncStorage.removeItem(CACHED_AUTO_LOCATION_KEY);
    return null;
  } catch (error) {
    console.error('Failed to get cached auto location from storage:', error);
    return null;
  }
}

export async function saveCachedAutoLocation(
  location: UserLocation,
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      CACHED_AUTO_LOCATION_KEY,
      JSON.stringify(location),
    );
  } catch (error) {
    console.error('Failed to save cached auto location to storage:', error);
  }
}

export async function getRecentLocations(): Promise<UserLocation[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENT_LOCATIONS_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidLocation);
    }

    await AsyncStorage.removeItem(RECENT_LOCATIONS_KEY);
    return [];
  } catch (error) {
    console.error('Failed to get recent locations from storage:', error);
    return [];
  }
}

export async function saveRecentLocations(
  locations: UserLocation[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      RECENT_LOCATIONS_KEY,
      JSON.stringify(locations),
    );
  } catch (error) {
    console.error('Failed to save recent locations to storage:', error);
  }
}

export async function addRecentLocation(
  location: UserLocation,
): Promise<UserLocation[]> {
  try {
    const current = await getRecentLocations();
    const filtered = current.filter(
      (item) => !areLocationsEqual(item, location),
    );
    const updated = [location, ...filtered].slice(0, MAX_RECENT_LOCATIONS);
    await saveRecentLocations(updated);
    return updated;
  } catch (error) {
    console.error('Failed to add recent location to storage:', error);
    return [];
  }
}

export async function removeRecentLocation(
  location: UserLocation,
): Promise<UserLocation[]> {
  try {
    const current = await getRecentLocations();
    const updated = current.filter(
      (item) => !areLocationsEqual(item, location),
    );
    await saveRecentLocations(updated);
    return updated;
  } catch (error) {
    console.error('Failed to remove recent location from storage:', error);
    return [];
  }
}

export async function clearRecentLocations(): Promise<void> {
  try {
    await AsyncStorage.removeItem(RECENT_LOCATIONS_KEY);
  } catch (error) {
    console.error('Failed to clear recent locations from storage:', error);
  }
}

