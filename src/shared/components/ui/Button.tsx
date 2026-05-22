import { ActivityIndicator, Pressable, Text } from 'react-native';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

const containerVariants: Record<Variant, string> = {
  primary: 'bg-raket-primary active:bg-raket-primary-dark',
  secondary: 'bg-raket-surface border border-raket-border active:bg-raket-border',
  ghost: 'bg-transparent active:bg-raket-surface',
  destructive: 'bg-raket-error active:opacity-80',
};

const textVariants: Record<Variant, string> = {
  primary: 'text-white font-semibold',
  secondary: 'text-raket-text font-medium',
  ghost: 'text-raket-primary font-medium',
  destructive: 'text-white font-semibold',
};

const sizeVariants: Record<Size, string> = {
  sm: 'py-2.5 px-4 rounded-lg',
  md: 'py-3.5 px-6 rounded-xl',
  lg: 'py-4 px-8 rounded-2xl',
};

const textSizes: Record<Size, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`
        items-center justify-center flex-row gap-2
        ${containerVariants[variant]}
        ${sizeVariants[size]}
        ${fullWidth ? 'w-full' : 'self-start'}
        ${isDisabled ? 'opacity-50' : ''}
      `}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#FFFFFF' : '#0ca682'}
        />
      )}
      <Text className={`${textVariants[variant]} ${textSizes[size]}`}>{label}</Text>
    </Pressable>
  );
}
