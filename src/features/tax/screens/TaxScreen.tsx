import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTaxSummary } from '../hooks/use-tax';
import { Card } from '@/shared/components/ui/Card';
import { Typography } from '@/shared/components/ui/Typography';
import { formatPhp } from '@/shared/lib/format';
import type { TaxQuarter } from '@/shared/types/api';

const CURRENT_YEAR = new Date().getFullYear();

function QuarterCard({ quarter }: { quarter: TaxQuarter }) {
  return (
    <Card>
      <View className="flex-row items-center justify-between">
        <View className="gap-1">
          <Typography variant="h3">
            {quarter.quarter} {quarter.year}
          </Typography>
          <Typography variant="caption" color="muted">
            Due {quarter.dueDate}
          </Typography>
        </View>
        <View className="items-end gap-1">
          <Typography variant="caption" color="muted">
            Gross receipts
          </Typography>
          <Typography>{formatPhp(quarter.grossReceiptsPhp)}</Typography>
          <Typography variant="caption" color="warning">
            Tax: {formatPhp(quarter.incomeTaxPhp)}
          </Typography>
        </View>
      </View>
    </Card>
  );
}

export function TaxScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, error } = useTaxSummary(CURRENT_YEAR);

  return (
    <ScrollView
      className="flex-1 bg-raket-bg"
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        gap: 16,
        paddingBottom: 32,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View className="gap-1">
        <Typography variant="label" color="muted">
          BIR Tax Summary
        </Typography>
        <Typography variant="h2">{CURRENT_YEAR} ITR</Typography>
      </View>

      {isLoading && (
        <View className="py-12 items-center">
          <ActivityIndicator color="#F59E0B" />
        </View>
      )}

      {error && <Typography color="error">Failed to load tax data.</Typography>}

      {data && (
        <>
          <Card>
            <View className="flex-row justify-between">
              <View className="gap-1">
                <Typography variant="label" color="muted">
                  Annual gross
                </Typography>
                <Typography variant="h2">{formatPhp(data.annualGrossPhp)}</Typography>
              </View>
              <View className="items-end gap-1">
                <Typography variant="label" color="muted">
                  Total tax (8%)
                </Typography>
                <Typography variant="h2" color="warning">
                  {formatPhp(data.annualTaxPhp)}
                </Typography>
              </View>
            </View>
          </Card>

          <View className="gap-3">
            {data.quarters.map((quarter) => (
              <QuarterCard key={`${quarter.quarter}-${quarter.year}`} quarter={quarter} />
            ))}
          </View>

          <Card>
            <View className="gap-2">
              <Typography variant="h3">AI Summary</Typography>
              <Typography color="muted">{data.aiNarrative}</Typography>
            </View>
          </Card>

          <Card>
            <View className="gap-2">
              <Typography variant="h3">Next steps</Typography>
              <Typography variant="caption" color="muted">
                1. Download the pre-filled 1701Q from the web app{'\n'}
                2. Open eBIRForms and enter these values{'\n'}
                3. Submit and pay at your AAB before the due date{'\n'}
                {'\n'}
                Raket prepares your ITR — you submit via eBIRForms.
              </Typography>
            </View>
          </Card>
        </>
      )}
    </ScrollView>
  );
}
