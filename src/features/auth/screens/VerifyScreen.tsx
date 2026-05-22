import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useState } from 'react';
import { useOtp } from '../hooks/use-otp';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Typography } from '@/shared/components/ui/Typography';

export function VerifyScreen() {
  const router = useRouter();
  const { phone, verifyOtp, sendOtp, loading, error } = useOtp();
  const [token, setToken] = useState('');

  const handleVerify = async () => {
    await verifyOtp(token);
  };

  const handleResend = async () => {
    setToken('');
    await sendOtp();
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
            <Typography variant="h1">Enter your code</Typography>
            <Typography color="muted">We sent a 6-digit code to {phone}.</Typography>
          </View>

          <View className="gap-4">
            <Input
              label="One-time code"
              value={token}
              onChangeText={setToken}
              placeholder="123456"
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="one-time-code"
              error={error ?? undefined}
            />

            <Button
              label="Verify"
              onPress={handleVerify}
              loading={loading}
              disabled={token.length !== 6}
              fullWidth
            />

            <Button label="Resend code" onPress={handleResend} variant="ghost" fullWidth />

            <Button
              label="Use a different number"
              onPress={() => router.back()}
              variant="ghost"
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
