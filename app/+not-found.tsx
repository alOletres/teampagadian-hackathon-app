import { Link, Stack } from 'expo-router';
import { View } from 'react-native';
import { Typography } from '@/shared/components/ui/Typography';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center bg-raket-bg gap-4 p-6">
        <Typography variant="h2">Screen not found</Typography>
        <Link href="/(tabs)">
          <Typography color="primary">Go home</Typography>
        </Link>
      </View>
    </>
  );
}
