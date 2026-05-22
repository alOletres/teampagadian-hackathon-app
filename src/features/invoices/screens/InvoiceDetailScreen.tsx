import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useInvoice, useSendInvoice } from '../hooks/use-invoices';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Input } from '@/shared/components/ui/Input';
import { Typography } from '@/shared/components/ui/Typography';
import { formatCurrency, formatDate } from '@/shared/lib/format';

export function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [clientEmail, setClientEmail] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);

  const { data: invoice, isLoading } = useInvoice(id);
  const { mutate: sendInvoice, isPending: isSending } = useSendInvoice();

  const handleSend = () => {
    sendInvoice(
      { id, email: clientEmail },
      {
        onSuccess: () => {
          setShowEmailInput(false);
          Alert.alert('Sent!', `Invoice sent to ${clientEmail}.`);
        },
      },
    );
  };

  return (
    <View className="flex-1 bg-raket-bg">
      <View
        style={{ paddingTop: insets.top + 16 }}
        className="flex-row items-center gap-3 px-4 pb-4 border-b border-raket-border"
      >
        <Pressable onPress={() => router.back()} className="p-1">
          <Ionicons name="arrow-back" size={24} color="#9CA3AF" />
        </Pressable>
        <Typography variant="h3">Invoice</Typography>
      </View>

      {isLoading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#F59E0B" />
        </View>
      )}

      {invoice && (
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}
          showsVerticalScrollIndicator={false}
        >
          <Card>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Typography color="muted">Client</Typography>
                <Typography>{invoice.client.name}</Typography>
              </View>
              <View className="flex-row justify-between">
                <Typography color="muted">Amount</Typography>
                <Typography variant="h3">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </Typography>
              </View>
              <View className="flex-row justify-between">
                <Typography color="muted">Issued</Typography>
                <Typography>{formatDate(invoice.issueDate)}</Typography>
              </View>
              <View className="flex-row justify-between">
                <Typography color="muted">Due</Typography>
                <Typography>{formatDate(invoice.dueDate)}</Typography>
              </View>
            </View>
          </Card>

          <Card padding="none">
            <View className="p-4 border-b border-raket-border">
              <Typography variant="h3">Line items</Typography>
            </View>
            {invoice.lineItems.map((item) => (
              <View
                key={item.id}
                className="flex-row items-start justify-between p-4 border-b border-raket-border last:border-0"
              >
                <View className="flex-1 mr-4 gap-0.5">
                  <Typography variant="caption">{item.description}</Typography>
                  <Typography variant="caption" color="muted">
                    {item.quantity} {item.unit} × {formatCurrency(item.rate, invoice.currency)}
                  </Typography>
                </View>
                <Typography variant="caption">
                  {formatCurrency(item.amount, invoice.currency)}
                </Typography>
              </View>
            ))}
          </Card>

          {invoice.status === 'draft' || invoice.status === 'sent' ? (
            <View className="gap-3">
              {showEmailInput ? (
                <>
                  <Input
                    label="Client email"
                    value={clientEmail}
                    onChangeText={setClientEmail}
                    placeholder="client@company.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <Button
                    label="Send invoice"
                    onPress={handleSend}
                    loading={isSending}
                    disabled={!clientEmail.includes('@')}
                    fullWidth
                  />
                  <Button
                    label="Cancel"
                    onPress={() => setShowEmailInput(false)}
                    variant="ghost"
                    fullWidth
                  />
                </>
              ) : (
                <Button
                  label="Send to client"
                  onPress={() => setShowEmailInput(true)}
                  fullWidth
                />
              )}
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}
