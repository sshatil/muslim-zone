import type { UserLocation } from '@muslim-zone/core';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LocationMode = 'automatic' | 'manual';

export const LOCATION_MODE_KEY = 'muslim-zone-location-mode';
export const MANUAL_LOCATION_KEY = 'muslim-zone-manual-location';
export const CACHED_AUTO_LOCATION_KEY = 'muslim-zone-cached-auto-location';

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
