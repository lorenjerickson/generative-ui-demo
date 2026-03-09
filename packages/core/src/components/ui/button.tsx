import * as React from 'react';
import { cn } from '../../utils';

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'outline' | 'ghost' | 'accent';
    size?: 'default' | 'sm' | 'lg' | 'icon';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'default', size = 'default', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium ring-offset-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
                    {
                        'bg-brand-500 text-white hover:bg-brand-600 shadow-sm': variant === 'default',
                        'border border-brand-200 bg-white hover:bg-brand-100 text-brand-900': variant === 'outline',
                        'hover:bg-brand-100 hover:text-brand-900 text-brand-700': variant === 'ghost',
                        'bg-accent-500 text-white hover:bg-accent-600 shadow-sm': variant === 'accent',
                        'h-10 px-4 py-2': size === 'default',
                        'h-9 rounded-full px-3': size === 'sm',
                        'h-11 rounded-full px-8 text-base': size === 'lg',
                        'h-10 w-10': size === 'icon',
                    },
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = 'Button';

export { Button };
