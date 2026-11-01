import { Ionicons } from '@expo/vector-icons';
import {
  locationSearchResultToManualLocation,
  type LocationSearchResult,
  type UserLocation,
} from '@muslim-zone/core';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';
import { useDebounce } from '@/hooks/use-debounce';
import { useLocation } from '@/hooks/use-location';
import { useLocationSearch } from '@/hooks/use-location-search';
import { formatSearchLocation } from '@/lib/location-display';
import { areLocationsEqual } from '@/lib/location-storage';

interface ManualLocationSearchProps {
  onSelectLocation?: (location: UserLocation) => void;
  onCancel?: () => void;
}

export function ManualLocationSearch({
  onSelectLocation,
  onCancel,
}: ManualLocationSearchProps) {
  const { colorScheme } = useTheme();
  const {
    selectManualLocation,
    recentLocations,
    removeRecentLocation,
    clearRecentLocations,
    manualLocation,
  } = useLocation();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);

  const {
    data: locations = [],
    isFetching,
    error,
  } = useLocationSearch(debouncedQuery);

  const handleSelectSearchResult = async (result: LocationSearchResult) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics not supported or ignored
    }

    const location = locationSearchResultToManualLocation(result);
    await selectManualLocation(location);
    setQuery('');
    onSelectLocation?.(location);
  };

  const handleSelectRecentLocation = async (location: UserLocation) => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics not supported or ignored
    }

    await selectManualLocation(location);
    setQuery('');
    onSelectLocation?.(location);
  };

  const hasQuery = query.trim().length >= 2;
  const isDark = colorScheme === 'dark';

  return (
    <View className='gap-3'>
      {/* Search Input Bar */}
      <View
        className={`flex-row items-center rounded-xl border px-3 py-2.5 ${
          isDark
            ? 'border-white/10 bg-white/5'
            : 'border-black/10 bg-black/[0.03]'
        }`}
      >
        <Ionicons
          name='search-outline'
          size={18}
          color={isDark ? '#E9C349' : '#003527'}
        />

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder='Search city, e.g. London, Wuhan'
          placeholderTextColor={isDark ? '#888888' : '#737373'}
          className='ml-2.5 flex-1 text-base text-[#003527] dark:text-white'
          autoCorrect={false}
          autoCapitalize='words'
          returnKeyType='search'
        />

        {isFetching ? (
          <ActivityIndicator
            size='small'
            color={isDark ? '#E9C349' : '#003527'}
          />
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={() => setQuery('')} hitSlop={10}>
            <Ionicons
              name='close-circle'
              size={18}
              color={isDark ? '#888888' : '#999999'}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* When no query is typed: Show Recent Locations or Search prompt */}
      {!hasQuery && (
        <>
          {recentLocations.length > 0 ? (
            <View className='mt-1 gap-2'>
              <View className='flex-row items-center justify-between px-1'>
                <View className='flex-row items-center gap-1.5'>
                  <Ionicons
                    name='time-outline'
                    size={14}
                    color={isDark ? '#FED65B' : '#003527'}
                  />
                  <Text className='text-xs font-semibold uppercase tracking-wider text-[#003527]/70 dark:text-white/70'>
                    Recent Locations
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => void clearRecentLocations()}
                  hitSlop={8}
                >
                  <Text className='text-xs font-medium text-red-500/80 dark:text-red-400/80'>
                    Clear all
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                className={`overflow-hidden rounded-xl border ${
                  isDark
                    ? 'border-white/10 bg-white/5'
                    : 'border-black/10 bg-black/[0.02]'
                }`}
              >
                {recentLocations.map((loc, index) => {
                  const isCurrent =
                    manualLocation && areLocationsEqual(manualLocation, loc);

                  return (
                    <View
                      key={`${loc.latitude}-${loc.longitude}-${index}`}
                      className={`flex-row items-center justify-between p-3 ${
                        index !== 0
                          ? isDark
                            ? 'border-t border-white/10'
                            : 'border-t border-black/10'
                          : ''
                      }`}
                    >
                      <TouchableOpacity
                        onPress={() => void handleSelectRecentLocation(loc)}
                        activeOpacity={0.7}
                        className='mr-2 flex-1 flex-row items-center gap-3'
                      >
                        <View
                          className={`size-8 items-center justify-center rounded-full ${
                            isCurrent
                              ? isDark
                                ? 'bg-[#FED65B]/25'
                                : 'bg-[#003527]/15'
                              : isDark
                                ? 'bg-white/10'
                                : 'bg-black/5'
                          }`}
                        >
                          <Ionicons
                            name='location'
                            size={16}
                            color={
                              isCurrent
                                ? isDark
                                  ? '#FED65B'
                                  : '#003527'
                                : isDark
                                  ? '#A3A3A3'
                                  : '#737373'
                            }
                          />
                        </View>

                        <View className='flex-1'>
                          <View className='flex-row items-center gap-1.5'>
                            <Text className='text-[15px] font-semibold text-[#003527] dark:text-white'>
                              {loc.flag ? `${loc.flag} ` : ''}
                              {loc.city}
                            </Text>

                            {isCurrent && (
                              <View className='rounded-full bg-[#003527]/10 px-2 py-0.5 dark:bg-[#FED65B]/20'>
                                <Text className='text-[9px] font-bold uppercase text-[#003527] dark:text-[#FED65B]'>
                                  Active
                                </Text>
                              </View>
                            )}
                          </View>

                          <Text className='mt-0.5 text-xs text-[#003527]/70 dark:text-white/70'>
                            {loc.country ? loc.country : loc.timezone ?? ''}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => void removeRecentLocation(loc)}
                        hitSlop={10}
                        className='p-1.5'
                      >
                        <Ionicons
                          name='close'
                          size={16}
                          color={isDark ? '#888888' : '#999999'}
                        />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : (
            <Text className='px-1 text-xs text-[#003527]/60 dark:text-white/60'>
              Enter at least 2 characters to search for a city.
            </Text>
          )}
        </>
      )}

      {/* Error State */}
      {error && (
        <View className='rounded-xl border border-red-500/20 bg-red-500/10 p-3'>
          <Text className='text-xs font-medium text-red-600 dark:text-red-400'>
            Unable to search locations. Please check your internet connection.
          </Text>
        </View>
      )}

      {/* Empty State */}
      {hasQuery && !isFetching && !error && locations.length === 0 && (
        <View className='items-center justify-center rounded-xl border border-dashed border-[#003527]/20 py-6 dark:border-white/20'>
          <Ionicons
            name='location-outline'
            size={24}
            color={isDark ? '#E9C349' : '#003527'}
          />
          <Text className='mt-2 text-sm font-semibold text-[#003527] dark:text-white'>
            No locations found
          </Text>
          <Text className='mt-0.5 text-xs text-[#003527]/60 dark:text-white/60'>
            Try another city name or spelling.
          </Text>
        </View>
      )}

      {/* Results List */}
      {locations.length > 0 && (
        <View
          className={`overflow-hidden rounded-xl border ${
            isDark
              ? 'border-white/10 bg-white/5'
              : 'border-black/10 bg-black/[0.02]'
          }`}
        >
          {locations.map((location, index) => {
            const formatted = formatSearchLocation(location);
            return (
              <TouchableOpacity
                key={`${location.id}-${index}`}
                onPress={() => void handleSelectSearchResult(location)}
                activeOpacity={0.7}
                className={`flex-row items-center gap-3 p-3.5 ${
                  index !== 0
                    ? isDark
                      ? 'border-t border-white/10'
                      : 'border-t border-black/10'
                    : ''
                }`}
              >
                <View
                  className={`size-8 items-center justify-center rounded-full ${
                    isDark ? 'bg-[#FED65B]/15' : 'bg-[#003527]/10'
                  }`}
                >
                  <Ionicons
                    name='location'
                    size={16}
                    color={isDark ? '#FED65B' : '#003527'}
                  />
                </View>

                <View className='flex-1'>
                  <Text className='text-[15px] font-semibold text-[#003527] dark:text-white'>
                    {location.name}
                  </Text>
                  {formatted ? (
                    <Text className='mt-0.5 text-xs text-[#003527]/70 dark:text-white/70'>
                      {formatted}
                    </Text>
                  ) : null}
                  {location.timezone ? (
                    <Text className='mt-0.5 text-[11px] text-[#003527]/50 dark:text-white/50'>
                      {location.timezone}
                    </Text>
                  ) : null}
                </View>

                <Ionicons
                  name='chevron-forward'
                  size={16}
                  color={isDark ? '#737373' : '#A3A3A3'}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Cancel button if search was opened to change an existing location */}
      {onCancel && (
        <TouchableOpacity
          onPress={onCancel}
          className='items-center py-2'
          activeOpacity={0.7}
        >
          <Text className='text-sm font-medium text-[#003527]/80 dark:text-white/80'>
            Cancel
          </Text>
        </TouchableOpacity>
      )}

      {/* Attribution */}
      <Text className='px-1 text-[11px] text-[#003527]/50 dark:text-white/50'>
        Location search provided by Open-Meteo / GeoNames.
      </Text>
    </View>
  );
}
