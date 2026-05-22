import { Text } from 'react-native';
import type { TextProps } from 'react-native';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label' | 'mono';
type Color = 'default' | 'muted' | 'primary' | 'success' | 'error' | 'warning';

interface TypographyProps extends TextProps {
  variant?: Variant;
  color?: Color;
}

const variantClasses: Record<Variant, string> = {
  h1: 'text-3xl font-bold tracking-tight',
  h2: 'text-2xl font-semibold tracking-tight',
  h3: 'text-lg font-semibold',
  body: 'text-base',
  caption: 'text-sm',
  label: 'text-xs font-medium uppercase tracking-wider',
  mono: 'text-sm font-mono',
};

const colorClasses: Record<Color, string> = {
  default: 'text-raket-text',
  muted: 'text-raket-muted',
  primary: 'text-raket-primary',
  success: 'text-raket-success',
  error: 'text-raket-error',
  warning: 'text-raket-warning',
};

export function Typography({
  variant = 'body',
  color = 'default',
  children,
  ...props
}: TypographyProps) {
  return (
    <Text className={`${variantClasses[variant]} ${colorClasses[color]}`} {...props}>
      {children}
    </Text>
  );
}
