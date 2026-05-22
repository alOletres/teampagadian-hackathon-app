import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useOtp } from '../hooks/use-otp';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Typography } from '@/shared/components/ui/Typography';

export function LoginScreen() {
  const router = useRouter();
  const { phone, setPhone, sendOtp, loading, error } = useOtp();

  const handleSend = async () => {
    await sendOtp();
    router.push('/(auth)/verify');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-raket-bg"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-12 gap-8">
          <View className="gap-2">
            <Typography variant="h1">Welcome to Raket</Typography>
            <Typography color="muted">Get paid by global clients in minutes, not days.</Typography>
          </View>

          <View className="gap-4">
            <Input
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+63 912 345 6789"
              keyboardType="phone-pad"
              autoComplete="tel"
              error={error ?? undefined}
              hint="We'll send a one-time code to this number."
            />

            <Button
              label="Send code"
              onPress={handleSend}
              loading={loading}
              disabled={phone.length < 10}
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
