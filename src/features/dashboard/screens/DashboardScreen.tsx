import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDashboard } from '../hooks/use-dashboard';
import { EarningsSummary } from '../components/EarningsSummary';
import { FxComparison } from '../components/FxComparison';
import { Typography } from '@/shared/components/ui/Typography';

export function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, error } = useDashboard();

  return (
    <ScrollView
      className="flex-1 bg-raket-bg"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, gap: 20, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="gap-1">
        <Typography variant="label" color="muted">
          Dashboard
        </Typography>
        <Typography variant="h2">Your earnings</Typography>
      </View>

      {isLoading && (
        <View className="py-12 items-center">
          <ActivityIndicator color="#F59E0B" />
        </View>
      )}

      {error && (
        <Typography color="error">Failed to load dashboard. Pull to refresh.</Typography>
      )}

      {data && <EarningsSummary data={data} />}

      <FxComparison />
    </ScrollView>
  );
}
