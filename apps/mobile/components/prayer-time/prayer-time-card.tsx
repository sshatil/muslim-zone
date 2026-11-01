import { useTheme } from '@/context/ThemeContext';
import { usePrayerTiming } from '@/hooks/use-prayer-timing';
import { getPrayerIcon } from '@/utils/prayer-time';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DateTime } from 'luxon';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { CountdownDisplay } from './countdown';

export default function PrayerTimeCard() {
  const { locationData, prayerData, currentPrayerInfo, arabicDate } =
    usePrayerTiming();
  const { colorScheme } = useTheme();

  if (!locationData || !currentPrayerInfo || !prayerData) return null;

  const activeIconColor = colorScheme === 'dark' ? '#241A00' : '#FFFFFF';
  const iconColor = colorScheme === 'dark' ? '#9e9c95' : '#241A00';

  return (
    <View className='mt-16'>
      <Image
        source={require('@/assets/images/overlay-top.png')}
        className='absolute -top-4 right-0 h-40 w-40'
        blurRadius={25}
      />

      <Image
        source={require('@/assets/images/overlay.png')}
        className='absolute -bottom-12 -left-2 h-40 w-40'
        blurRadius={25}
      />
      <View className='mx-2 my-4 rounded-[40px] bg-white/70 dark:bg-[#064E3B66]/40'>
        <View className=''>
          {/* Header */}
          <View className='px-10 pb-4 pt-10'>
            <View className='flex-row items-center justify-center gap-3'>
              <Text className='text-typography-950 text-xl font-bold dark:text-white'>
                {arabicDate}
              </Text>
              <View className='h-2 w-2 rounded-xl bg-gray-500'></View>
              <Text className='text-typography-950 text-xl font-bold dark:text-white'>
                {currentPrayerInfo.currentPrayerTime.toFormat('dd LLL')}
              </Text>
            </View>

            {/* Current Prayer */}
            <View className='mb-3 mt-6 flex-row items-center justify-between'>
              <View>
                <Text className='text-typography-950/60 mb-1 text-[12px] font-semibold uppercase leading-4 dark:text-white/60'>
                  Up Next
                </Text>
                <View className=''>
                  <Text className='text-typography-950 mt-3 text-5xl font-extrabold dark:text-white'>
                    {currentPrayerInfo.nextPrayerName}
                  </Text>
                </View>
                <View className='mt-2 flex-row items-center gap-2'>
                  <CountdownDisplay
                    nextPrayerTime={currentPrayerInfo.nextPrayerTime}
                    timezone={locationData.timezone ?? ''}
                    className='text-typography-950 text-2xl font-semibold dark:text-[#FED65B]'
                  />
                  <Text className='text-typography-950/80 text-sm font-medium dark:text-white/60'>
                    Remaining
                  </Text>
                </View>
              </View>
              <View className='grid items-center'>
                <Text className='text-typography-950 py-1.5 text-[20px] font-bold leading-8 dark:text-white'>
                  {currentPrayerInfo.currentPrayer}:{' '}
                  {currentPrayerInfo.currentPrayerTime.toFormat('hh:mm a')}
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/settings')}
                  activeOpacity={0.7}
                  className='flex-row items-center gap-1'
                >
                  <Text className='text-sm'>{locationData.flag}</Text>
                  <Ionicons
                    name='location-outline'
                    size={14}
                    color={iconColor}
                  />
                  <Text className='text-sm font-bold text-[#735C00] dark:text-[#FED65B]'>
                    {locationData.city}
                  </Text>
                  <Feather name='edit' size={14} color={iconColor} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View className='bg-typography-950/20 mb-1 h-px' />

          {/* Daily Prayer Row */}
          <View className='mt-2 flex-row justify-between rounded-lg px-2 py-6'>
            {Object.entries(prayerData.prayerTimes).map(([key, time]) => {
              const isActive = key === currentPrayerInfo.currentPrayer;
              const timeInZone = DateTime.fromJSDate(new Date(time)).setZone(
                locationData.timezone,
              );
              return (
                <View
                  key={key}
                  className={`items-center rounded-lg px-1 py-1 ${
                    isActive ? 'bg-primary-500 dark:bg-[#FED65B]' : ''
                  }`}
                >
                  <Ionicons
                    name={getPrayerIcon(key)}
                    size={16}
                    color={isActive ? activeIconColor : iconColor}
                  />
                  <Text
                    className={`mt-0.5 text-base ${
                      isActive
                        ? 'font-bold text-white/80 dark:text-[#241A00]'
                        : 'text-typography-950/60'
                    }`}
                  >
                    {key}
                  </Text>
                  <Text
                    className={`text-sm ${
                      isActive
                        ? 'font-bold text-white dark:text-[#241A00]'
                        : 'text-typography-950/60 font-bold'
                    }`}
                  >
                    {timeInZone.toFormat('hh:mm a')}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
