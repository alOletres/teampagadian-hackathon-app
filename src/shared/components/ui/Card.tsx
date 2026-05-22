import { View } from 'react-native';
import type { ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingVariants = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function Card({ padding = 'md', children, ...props }: CardProps) {
  return (
    <View
      className={`bg-raket-surface border border-raket-border rounded-2xl ${paddingVariants[padding]}`}
      {...props}
    >
      {children}
    </View>
  );
}
