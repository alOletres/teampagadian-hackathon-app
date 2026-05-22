import { View } from 'react-native';
import { Card } from '@/shared/components/ui/Card';
import { Typography } from '@/shared/components/ui/Typography';
import { formatPhp } from '@/shared/lib/format';
import type { DashboardSummary } from '@/shared/types/api';

interface EarningsSummaryProps {
  data: DashboardSummary;
}

interface StatProps {
  label: string;
  value: string;
  color?: 'default' | 'success' | 'primary';
}

function Stat({ label, value, color = 'default' }: StatProps) {
  return (
    <View className="gap-1">
      <Typography variant="label" color="muted">
        {label}
      </Typography>
      <Typography variant="h3" color={color}>
        {value}
      </Typography>
    </View>
  );
}

export function EarningsSummary({ data }: EarningsSummaryProps) {
  return (
    <View className="gap-3">
      <Card>
        <View className="gap-1">
          <Typography variant="label" color="muted">
            Total earned
          </Typography>
          <Typography variant="h1" color="primary">
            {formatPhp(data.totalEarningsPhp)}
          </Typography>
        </View>
      </Card>

      <View className="flex-row gap-3">
        <Card padding="md" style={{ flex: 1 }}>
          <Stat label="This month" value={formatPhp(data.thisMonthPhp)} color="success" />
        </Card>

        <Card padding="md" style={{ flex: 1 }}>
          <Stat label="Pending" value={`${data.pendingCount} invoices`} />
        </Card>
      </View>

      <Card>
        <View className="flex-row items-center justify-between">
          <Typography variant="caption" color="muted">
            Saved vs PayPal
          </Typography>
          <Typography variant="h3" color="success">
            +{formatPhp(data.savingsVsPaypalPhp)}
          </Typography>
        </View>
      </Card>
    </View>
  );
}
