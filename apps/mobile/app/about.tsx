import { Ionicons } from '@expo/vector-icons';
import { Image, ScrollView, Text, View } from 'react-native';

export default function AboutScreen() {
  return (
    <ScrollView className='flex-1 px-4 pt-16'>
      {/* App header */}
      <View className='mb-6 items-center'>
        <View className='bg-tertiary-500/20 mb-3 rounded-full'>
          {/* <Ionicons name='moon-outline' size={32} color='#FED65B' /> */}
          <Image
            source={require('@/assets/images/icon.png')}
            style={{ width: 100, height: 100 }}
          />
        </View>

        <Text className='text-typography-950 text-xl font-bold dark:text-white'>
          Muslim Zone
        </Text>

        <Text className='text-typography-500 mt-1 text-center text-sm'>
          Your daily companion for duas, prayers, and spiritual growth.
        </Text>
      </View>

      {/* Section: About */}
      <View className='bg-background-0 mb-6 rounded-2xl p-4 dark:bg-white/5'>
        <Text className='text-typography-950 mb-2 text-base font-semibold dark:text-white'>
          About This App
        </Text>

        <Text className='text-typography-500 text-sm leading-6'>
          This app helps you access daily duas, prayer times, and Islamic
          guidance in a simple and modern way. It is designed to help you stay
          connected with your faith throughout the day.
        </Text>
      </View>

      {/* Section: Features */}
      <View className='bg-background-0 mb-6 rounded-2xl p-4 dark:bg-white/5'>
        <Text className='text-typography-950 mb-3 text-base font-semibold dark:text-white'>
          Features
        </Text>

        <View className='gap-2'>
          <FeatureItem text='Daily Duas collection' />
          <FeatureItem text='Prayer time tracking' />
          <FeatureItem text='Search and categories' />
          <FeatureItem text='Clean and modern UI' />
        </View>
      </View>

      {/* Section: Version */}
      <View className='bg-background-0 rounded-2xl p-4 dark:bg-white/5'>
        <Text className='text-typography-500 text-center text-sm'>
          Version 0.2.0
        </Text>
      </View>
    </ScrollView>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <View className='flex-row items-center gap-2'>
      <Ionicons name='checkmark-circle' size={16} color='#22C55E' />
      <Text className='text-typography-500 text-sm'>{text}</Text>
    </View>
  );
}
