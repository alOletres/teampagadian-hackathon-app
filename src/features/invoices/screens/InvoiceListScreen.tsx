import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useInvoices } from '../hooks/use-invoices';
import { InvoiceCard } from '../components/InvoiceCard';
import { Typography } from '@/shared/components/ui/Typography';
import type { Invoice } from '@/shared/types/api';

export function InvoiceListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: invoices, isLoading, error } = useInvoices();

  const handlePress = (id: string) => router.push(`/invoices/${id}`);
  const handleNew = () => router.push('/invoices/new');

  return (
    <View className="flex-1 bg-raket-bg">
      <View
        style={{ paddingTop: insets.top + 16 }}
        className="flex-row items-center justify-between px-4 pb-4 border-b border-raket-border"
      >
        <Typography variant="h2">Invoices</Typography>
        <Pressable
          onPress={handleNew}
          className="bg-raket-primary rounded-xl px-4 py-2.5 flex-row items-center gap-1.5"
        >
          <Ionicons name="add" size={18} color="#0A0F1E" />
          <Typography variant="caption" style={{ color: '#0A0F1E', fontWeight: '600' }}>
            New
          </Typography>
        </Pressable>
      </View>

      {isLoading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#F59E0B" />
        </View>
      )}

      {error && (
        <View className="flex-1 items-center justify-center px-6">
          <Typography color="error" style={{ textAlign: 'center' }}>
            Failed to load invoices.
          </Typography>
        </View>
      )}

      {invoices && (
        <FlatList<Invoice>
          data={invoices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <InvoiceCard invoice={item} onPress={handlePress} />}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="pt-24 items-center gap-2">
              <Typography color="muted">No invoices yet.</Typography>
              <Typography color="primary" onPress={handleNew}>
                Create your first invoice
              </Typography>
            </View>
          }
        />
      )}
    </View>
  );
}
