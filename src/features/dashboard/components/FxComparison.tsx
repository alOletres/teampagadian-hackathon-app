import { View } from 'react-native';
import { Card } from '@/shared/components/ui/Card';
import { Typography } from '@/shared/components/ui/Typography';

interface FxRow {
  provider: string;
  fee: string;
  settlement: string;
  isRaket?: boolean;
}

const FX_ROWS: FxRow[] = [
  { provider: 'Raket', fee: '1%', settlement: 'Minutes', isRaket: true },
  { provider: 'PayPal', fee: '4-7%', settlement: '3-5 days' },
  { provider: 'Wise', fee: '~1.5%', settlement: '1-3 days' },
  { provider: 'Bank wire', fee: '₱500+', settlement: '3-5 days' },
];

export function FxComparison() {
  return (
    <Card padding="none">
      <View className="p-4 border-b border-raket-border">
        <Typography variant="h3">FX Comparison</Typography>
        <Typography variant="caption" color="muted">
          On a $500 invoice
        </Typography>
      </View>

      {FX_ROWS.map((row, index) => (
        <View
          key={row.provider}
          className={`flex-row items-center px-4 py-3 ${
            index < FX_ROWS.length - 1 ? 'border-b border-raket-border' : ''
          } ${row.isRaket ? 'bg-raket-primary/10' : ''}`}
        >
          <Typography
            variant="caption"
            color={row.isRaket ? 'primary' : 'default'}
            style={{ flex: 1, fontWeight: row.isRaket ? '600' : '400' }}
          >
            {row.provider}
          </Typography>
          <Typography
            variant="caption"
            color={row.isRaket ? 'success' : 'muted'}
            style={{ width: 64, textAlign: 'right' }}
          >
            {row.fee}
          </Typography>
          <Typography
            variant="caption"
            color={row.isRaket ? 'success' : 'muted'}
            style={{ width: 80, textAlign: 'right' }}
          >
            {row.settlement}
          </Typography>
        </View>
      ))}
    </Card>
  );
}
