import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useTheme } from '@/context/ThemeContext';

import { ManualLocationSearch } from '@/components/settings/manual-location-search';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetItem,
  ActionsheetItemText,
} from '@/components/ui/actionsheet';
import { Card } from '@/components/ui/card';
import { useLocation } from '@/hooks/use-location';
import { formatCoordinates } from '@/lib/location-display';
import {
  defaultPrayerSettings,
  getPrayerNotificationSettings,
  PrayerNotificationSettings,
  savePrayerNotificationSettings,
  schedulePrayerNotifications,
} from '@/utils/notifications';

export default function Settings() {
  const { theme, setTheme, colorScheme } = useTheme();
  const [showThemeSheet, setShowThemeSheet] = useState(false);
  const [isChangingManual, setIsChangingManual] = useState(false);

  const {
    data: locationData,
    mode,
    manualLocation,
    automaticFallbackUsed,
    isFetching,
    setMode,
    clearManualLocation,
    refetch,
  } = useLocation();

  const [prayerSettings, setPrayerSettings] =
    useState<PrayerNotificationSettings>(defaultPrayerSettings);

  useEffect(() => {
    async function loadSettings() {
      const settings = await getPrayerNotificationSettings();
      setPrayerSettings(settings);
    }
    loadSettings();
  }, []);

  const handleTogglePrayer = async (
    prayer: keyof PrayerNotificationSettings,
    value: boolean,
  ) => {
    const newSettings = { ...prayerSettings, [prayer]: value };
    setPrayerSettings(newSettings);
    await savePrayerNotificationSettings(newSettings);

    if (locationData?.latitude && locationData?.longitude) {
      await schedulePrayerNotifications(
        locationData.latitude,
        locationData.longitude,
      );
    }
  };

  const themeOptions = [
    { label: 'Light', value: 'light', icon: 'sunny-outline' },
    { label: 'Dark', value: 'dark', icon: 'moon-outline' },
    { label: 'System', value: 'system', icon: 'phone-portrait-outline' },
  ];

  const selected = themeOptions.find((t) => t.value === theme);
  const isDark = colorScheme === 'dark';
  const switchColor = isDark ? '#E9C349' : '#003527';

  return (
    <>
      <Stack.Screen options={{ title: 'Settings', headerLargeTitle: true }} />

      <ScrollView
        className='flex-1'
        contentContainerClassName='p-4 gap-6 pb-20 pt-20'
        keyboardShouldPersistTaps='handled'
      >
        {/* Location Section */}
        <View className='gap-4'>
          <Text className='px-1 text-[26px] font-bold uppercase text-[#003527] dark:text-[#E9C349]'>
            Location
          </Text>

          <Card
            variant='outline'
            className='bg-background-0 gap-5 rounded-2xl p-5 dark:bg-[#001B13]'
          >
            <View>
              <Text className='text-base font-semibold text-[#003527] dark:text-white'>
                Prayer Time Location
              </Text>
              <Text className='mt-0.5 text-xs text-[#003527]/70 dark:text-white/70'>
                Choose whether to detect location automatically or set a city
                manually.
              </Text>
            </View>

            {/* Mode Selector Buttons */}
            <View className='flex-row gap-3'>
              {/* Automatic Option */}
              <TouchableOpacity
                onPress={() => setMode('automatic')}
                activeOpacity={0.8}
                className={`flex-1 rounded-xl border p-3.5 ${
                  mode === 'automatic'
                    ? 'border-[#003527] bg-[#003527]/10 dark:border-[#FED65B] dark:bg-[#FED65B]/15'
                    : 'border-outline-200 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]'
                }`}
              >
                <View className='mb-1 flex-row items-center gap-2'>
                  <Ionicons
                    name='navigate-circle'
                    size={18}
                    color={
                      mode === 'automatic'
                        ? isDark
                          ? '#FED65B'
                          : '#003527'
                        : isDark
                          ? '#A3A3A3'
                          : '#737373'
                    }
                  />
                  <Text
                    className={`text-sm font-semibold ${
                      mode === 'automatic'
                        ? 'text-[#003527] dark:text-[#FED65B]'
                        : 'text-[#003527]/80 dark:text-white/80'
                    }`}
                  >
                    Automatic
                  </Text>
                </View>
                <Text className='text-[11px] text-[#003527]/60 dark:text-white/60'>
                  GPS with IP fallback
                </Text>
              </TouchableOpacity>

              {/* Manual Option */}
              <TouchableOpacity
                onPress={() => setMode('manual')}
                activeOpacity={0.8}
                className={`flex-1 rounded-xl border p-3.5 ${
                  mode === 'manual'
                    ? 'border-[#003527] bg-[#003527]/10 dark:border-[#FED65B] dark:bg-[#FED65B]/15'
                    : 'border-outline-200 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]'
                }`}
              >
                <View className='mb-1 flex-row items-center gap-2'>
                  <Ionicons
                    name='location'
                    size={18}
                    color={
                      mode === 'manual'
                        ? isDark
                          ? '#FED65B'
                          : '#003527'
                        : isDark
                          ? '#A3A3A3'
                          : '#737373'
                    }
                  />
                  <Text
                    className={`text-sm font-semibold ${
                      mode === 'manual'
                        ? 'text-[#003527] dark:text-[#FED65B]'
                        : 'text-[#003527]/80 dark:text-white/80'
                    }`}
                  >
                    Manual
                  </Text>
                </View>
                <Text className='text-[11px] text-[#003527]/60 dark:text-white/60'>
                  Choose specific city
                </Text>
              </TouchableOpacity>
            </View>

            {/* Automatic Mode Details */}
            {mode === 'automatic' && (
              <View className='border-outline-200 gap-4 border-t pt-4 dark:border-white/10'>
                {automaticFallbackUsed && (
                  <View className='flex-row gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3'>
                    <Ionicons
                      name='warning-outline'
                      size={18}
                      color='#D97706'
                    />
                    <View className='flex-1'>
                      <Text className='text-xs font-semibold text-amber-700 dark:text-amber-400'>
                        Using approximate IP location
                      </Text>
                      <Text className='mt-0.5 text-[11px] text-amber-700/80 dark:text-amber-300/80'>
                        Device GPS was unavailable. If IP location is
                        inaccurate, switch to Manual mode.
                      </Text>
                    </View>
                  </View>
                )}

                {locationData ? (
                  <View className='rounded-xl bg-black/[0.03] p-4 dark:bg-white/5'>
                    <View className='flex-row items-start justify-between'>
                      <View className='flex-1 flex-row items-center gap-2'>
                        <Ionicons
                          name='navigate'
                          size={18}
                          color={isDark ? '#FED65B' : '#003527'}
                        />
                        <View className='flex-1'>
                          <Text className='text-base font-semibold text-[#003527] dark:text-white'>
                            {locationData.flag ? `${locationData.flag} ` : ''}
                            {locationData.city || 'Detected Location'}
                            {locationData.country
                              ? `, ${locationData.country}`
                              : ''}
                          </Text>
                          <Text className='mt-0.5 text-xs text-[#003527]/70 dark:text-white/70'>
                            {locationData.timezone ?? 'Timezone unavailable'}
                          </Text>
                        </View>
                      </View>

                      <View
                        className={`rounded-full px-2.5 py-0.5 ${
                          isDark ? 'bg-white/10' : 'bg-black/5'
                        }`}
                      >
                        <Text className='text-[10px] font-bold uppercase text-[#003527] dark:text-white'>
                          {locationData.source}
                        </Text>
                      </View>
                    </View>

                    <View className='mt-3 flex-row justify-between border-t border-black/5 pt-2.5 dark:border-white/10'>
                      <Text className='text-xs text-[#003527]/60 dark:text-white/60'>
                        Coordinates
                      </Text>
                      <Text className='font-mono text-xs text-[#003527] dark:text-white'>
                        {formatCoordinates(
                          locationData.latitude,
                          locationData.longitude,
                        )}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View className='items-center justify-center py-4'>
                    <ActivityIndicator
                      size='small'
                      color={isDark ? '#E9C349' : '#003527'}
                    />
                    <Text className='mt-2 text-xs text-[#003527]/60 dark:text-white/60'>
                      Detecting location...
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => void refetch()}
                  disabled={isFetching}
                  activeOpacity={0.7}
                  className={`border-outline-200 flex-row items-center justify-center gap-2 rounded-xl border py-3 dark:border-white/10 ${
                    isFetching ? 'opacity-60' : ''
                  }`}
                >
                  {isFetching ? (
                    <ActivityIndicator
                      size='small'
                      color={isDark ? '#FED65B' : '#003527'}
                    />
                  ) : (
                    <Ionicons
                      name='refresh-outline'
                      size={18}
                      color={isDark ? '#FED65B' : '#003527'}
                    />
                  )}
                  <Text className='text-sm font-medium text-[#003527] dark:text-white'>
                    {isFetching
                      ? 'Refreshing location...'
                      : 'Refresh automatic location'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Manual Mode Details */}
            {mode === 'manual' && (
              <View className='border-outline-200 gap-4 border-t pt-4 dark:border-white/10'>
                {manualLocation && !isChangingManual ? (
                  <>
                    <View className='rounded-xl bg-black/[0.03] p-4 dark:bg-white/5'>
                      <View className='flex-row items-start justify-between'>
                        <View className='flex-1 flex-row items-center gap-2'>
                          <Ionicons
                            name='location'
                            size={20}
                            color={isDark ? '#FED65B' : '#003527'}
                          />
                          <View className='flex-1'>
                            <Text className='text-base font-semibold text-[#003527] dark:text-white'>
                              {manualLocation.flag
                                ? `${manualLocation.flag} `
                                : ''}
                              {manualLocation.city}
                              {manualLocation.country
                                ? `, ${manualLocation.country}`
                                : ''}
                            </Text>
                            <Text className='mt-0.5 text-xs text-[#003527]/70 dark:text-white/70'>
                              {manualLocation.timezone ??
                                'Timezone unavailable'}
                            </Text>
                          </View>
                        </View>

                        <View
                          className={`rounded-full px-2.5 py-0.5 ${
                            isDark ? 'bg-[#FED65B]/20' : 'bg-[#003527]/10'
                          }`}
                        >
                          <Text className='text-[10px] font-bold uppercase text-[#003527] dark:text-[#FED65B]'>
                            Manual
                          </Text>
                        </View>
                      </View>

                      <View className='mt-3 flex-row justify-between border-t border-black/5 pt-2.5 dark:border-white/10'>
                        <Text className='text-xs text-[#003527]/60 dark:text-white/60'>
                          Coordinates
                        </Text>
                        <Text className='font-mono text-xs text-[#003527] dark:text-white'>
                          {formatCoordinates(
                            manualLocation.latitude,
                            manualLocation.longitude,
                          )}
                        </Text>
                      </View>
                    </View>

                    <View className='flex-row gap-3'>
                      <TouchableOpacity
                        onPress={() => setIsChangingManual(true)}
                        activeOpacity={0.7}
                        className='border-outline-200 flex-1 flex-row items-center justify-center gap-2 rounded-xl border py-3 dark:border-white/10'
                      >
                        <Ionicons
                          name='pencil-outline'
                          size={16}
                          color={isDark ? '#FED65B' : '#003527'}
                        />
                        <Text className='text-sm font-medium text-[#003527] dark:text-white'>
                          Change location
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={async () => {
                          await clearManualLocation();
                          setIsChangingManual(false);
                        }}
                        activeOpacity={0.7}
                        className='flex-row items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3'
                      >
                        <Ionicons
                          name='trash-outline'
                          size={16}
                          color='#EF4444'
                        />
                        <Text className='text-sm font-medium text-red-600 dark:text-red-400'>
                          Forget
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <View className='gap-3'>
                    <View>
                      <Text className='text-sm font-semibold text-[#003527] dark:text-white'>
                        {manualLocation
                          ? 'Change manual location'
                          : 'Choose a manual location'}
                      </Text>
                      <Text className='mt-0.5 text-xs text-[#003527]/60 dark:text-white/60'>
                        Search and select the city whose prayer times you want
                        to use.
                      </Text>
                    </View>

                    <ManualLocationSearch
                      onSelectLocation={() => setIsChangingManual(false)}
                      onCancel={
                        manualLocation
                          ? () => setIsChangingManual(false)
                          : undefined
                      }
                    />
                  </View>
                )}
              </View>
            )}
          </Card>
        </View>

        {/* Appearance Section */}
        <View className='gap-4'>
          <Text className='px-1 text-[26px] font-bold uppercase text-[#003527] dark:text-[#E9C349]'>
            Appearance
          </Text>

          <Card
            variant='outline'
            className='bg-background-0 rounded-2xl p-5 dark:bg-[#001B13]'
          >
            {/* Theme Selector Row */}
            <TouchableOpacity
              onPress={() => setShowThemeSheet(true)}
              className='flex-row items-center justify-between'
            >
              <View className='flex-row items-center gap-3'>
                <View className='items-center justify-center rounded-full p-2'>
                  <Ionicons
                    name={selected?.icon as any}
                    size={20}
                    color='#6366F1'
                  />
                </View>

                <View>
                  <Text className='text-base font-medium text-[#003527] dark:text-white'>
                    Theme
                  </Text>

                  <Text className='text-sm text-[#003527]/80 dark:text-white/80'>
                    {selected?.label}
                  </Text>
                </View>
              </View>

              <Ionicons name='chevron-forward' size={20} color='#A3A3A3' />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Prayer notifications section */}
        <View className='gap-4'>
          <Text className='px-1 text-[26px] font-bold uppercase text-[#003527] dark:text-[#E9C349]'>
            Prayer Alerts
          </Text>

          <Card
            variant='outline'
            className='bg-background-0 rounded-2xl p-5 dark:bg-[#001B13]'
          >
            {(
              Object.keys(defaultPrayerSettings) as Array<
                keyof PrayerNotificationSettings
              >
            ).map((prayer, index) => (
              <View
                key={prayer}
                className={`flex-row items-center justify-between p-2 ${
                  index !== 0 ? 'border-outline-200 border-t' : ''
                }`}
              >
                <View className='flex-row items-center gap-3'>
                  <Text className='text-[18px] text-[#003527] dark:text-white'>
                    {prayer}
                  </Text>
                </View>

                <Switch
                  value={prayerSettings[prayer]}
                  onValueChange={(val) => handleTogglePrayer(prayer, val)}
                  trackColor={{ false: switchColor, true: switchColor }}
                  thumbColor={prayerSettings[prayer] ? '#FFFFFF' : '#BFC9C3'}
                />
              </View>
            ))}
          </Card>
        </View>

        {/* General Section */}
        <View className='gap-4 pb-10'>
          <Text className='px-1 text-[26px] font-bold uppercase text-[#003527] dark:text-[#E9C349]'>
            General
          </Text>
          <Card
            variant='outline'
            className='bg-background-0 rounded-2xl p-5 dark:bg-[#001B13]'
          >
            <TouchableOpacity
              className='w-full p-2'
              onPress={() => router.push('/about')}
            >
              <View className='w-full flex-row items-center justify-between'>
                <View className='flex-row items-center gap-3'>
                  <Ionicons
                    name='information-circle-outline'
                    size={20}
                    color='#3B82F6'
                  />

                  <Text className='text-[18px] text-[#003527] dark:text-white'>
                    About
                  </Text>
                </View>

                <Ionicons name='chevron-forward' size={20} color='#A3A3A3' />
              </View>
            </TouchableOpacity>
          </Card>
        </View>
      </ScrollView>

      {/* Theme bottom sheet */}
      <Actionsheet
        isOpen={showThemeSheet}
        onClose={() => setShowThemeSheet(false)}
      >
        <ActionsheetBackdrop />

        <ActionsheetContent>
          {themeOptions.map((item) => (
            <ActionsheetItem
              key={item.value}
              onPress={() => {
                setTheme(item.value as any);
                setShowThemeSheet(false);
              }}
            >
              <View className='w-full flex-row items-center justify-between'>
                <View className='flex-row items-center gap-3'>
                  <Ionicons name={item.icon as any} size={20} color='#737373' />

                  <ActionsheetItemText>{item.label}</ActionsheetItemText>
                </View>

                {theme === item.value && (
                  <Ionicons name='checkmark' size={18} color='#6366F1' />
                )}
              </View>
            </ActionsheetItem>
          ))}
        </ActionsheetContent>
      </Actionsheet>
    </>
  );
}
