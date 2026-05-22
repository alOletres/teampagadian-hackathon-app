import { Pressable, View } from 'react-native';
import { Card } from '@/shared/components/ui/Card';
import { Typography } from '@/shared/components/ui/Typography';
import { formatCurrency, formatRelativeDate } from '@/shared/lib/format';
import type { Invoice, InvoiceStatus } from '@/shared/types/api';

interface InvoiceCardProps {
  invoice: Invoice;
  onPress: (id: string) => void;
}

const statusColors: Record<InvoiceStatus, string> = {
  draft: 'text-raket-muted',
  sent: 'text-raket-secondary',
  paid: 'text-raket-success',
  overdue: 'text-raket-error',
};

const statusLabels: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
};

export function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  return (
    <Pressable onPress={() => onPress(invoice.id)} className="active:opacity-75">
      <Card>
        <View className="flex-row items-start justify-between">
          <View className="gap-1 flex-1 mr-4">
            <Typography variant="h3">{invoice.client.name}</Typography>
            <Typography variant="caption" color="muted">
              {formatRelativeDate(invoice.dueDate)}
            </Typography>
          </View>

          <View className="items-end gap-1">
            <Typography variant="h3">
              {formatCurrency(invoice.amount, invoice.currency)}
            </Typography>
            <Typography
              variant="caption"
              className={statusColors[invoice.status]}
            >
              {statusLabels[invoice.status]}
            </Typography>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
