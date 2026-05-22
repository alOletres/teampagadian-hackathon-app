import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCreateInvoiceFromText } from '../hooks/use-invoices';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Typography } from '@/shared/components/ui/Typography';

type InputMode = 'text' | 'manual';

const MODES: { id: InputMode; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'text', label: 'Describe it', icon: 'sparkles-outline' },
  { id: 'manual', label: 'Manual', icon: 'create-outline' },
];

export function NewInvoiceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');

  const { mutate: createFromText, isPending, error } = useCreateInvoiceFromText();

  const handleCreate = () => {
    createFromText(
      { text },
      { onSuccess: (invoice) => router.replace(`/invoices/${invoice.id}`) },
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-raket-bg"
    >
      <View
        style={{ paddingTop: insets.top + 16 }}
        className="flex-row items-center gap-3 px-4 pb-4 border-b border-raket-border"
      >
        <Pressable onPress={() => router.back()} className="p-1">
          <Ionicons name="close" size={24} color="#9CA3AF" />
        </Pressable>
        <Typography variant="h3">New invoice</Typography>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row gap-2">
          {MODES.map(({ id, label, icon }) => (
            <Pressable
              key={id}
              onPress={() => setMode(id)}
              className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-xl border ${
                mode === id
                  ? 'bg-raket-primary/10 border-raket-primary'
                  : 'bg-raket-surface border-raket-border'
              }`}
            >
              <Ionicons
                name={icon}
                size={16}
                color={mode === id ? '#F59E0B' : '#6B7280'}
              />
              <Typography
                variant="caption"
                color={mode === id ? 'primary' : 'muted'}
                style={{ fontWeight: mode === id ? '600' : '400' }}
              >
                {label}
              </Typography>
            </Pressable>
          ))}
        </View>

        {mode === 'text' && (
          <View className="gap-4">
            <Input
              label="Describe your invoice"
              value={text}
              onChangeText={setText}
              placeholder="20 hours of UI design for Northwind at $80/hr, due in 14 days"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={{ minHeight: 100 }}
              error={error?.message}
            />

            <Typography variant="caption" color="muted">
              AI will parse this into a structured invoice you can review before sending.
            </Typography>

            <Button
              label="Generate invoice"
              onPress={handleCreate}
              loading={isPending}
              disabled={text.trim().length < 10}
              fullWidth
            />
          </View>
        )}

        {mode === 'manual' && (
          <View className="py-12 items-center gap-2">
            <Typography color="muted">Manual form coming soon.</Typography>
            <Typography variant="caption" color="muted">
              Use "Describe it" for now.
            </Typography>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
