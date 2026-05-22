import { Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, ...props }: InputProps) {
  const hasBorderError = !!error;

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium text-raket-text">{label}</Text>
      <TextInput
        placeholderTextColor="#9CA3AF"
        className={`
          bg-raket-surface rounded-xl px-4 py-3.5
          text-raket-text text-base border
          ${hasBorderError ? 'border-raket-error' : 'border-raket-border'}
        `}
        {...props}
      />
      {error ? (
        <Text className="text-xs text-raket-error">{error}</Text>
      ) : hint ? (
        <Text className="text-xs text-raket-muted">{hint}</Text>
      ) : null}
    </View>
  );
}
