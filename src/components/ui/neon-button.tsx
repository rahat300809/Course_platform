import React from 'react'
import { cn } from '../../lib/utils'
import { VariantProps, cva } from "class-variance-authority";

const buttonVariants = cva(
    "relative group border text-foreground mx-auto text-center rounded-full flex items-center justify-center transition-all duration-200",
    {
        variants: {
            variant: {
                default: "bg-blue-500/5 hover:bg-blue-500/0 border-blue-500/20",
                primary: "bg-primary/10 hover:bg-primary/20 border-primary/30 text-primary",
                secondary: "bg-secondary/10 hover:bg-secondary/20 border-secondary/30 text-secondary",
                solid: "bg-blue-500 hover:bg-blue-600 text-white border-transparent hover:border-foreground/50",
                ghost: "border-transparent bg-transparent hover:border-zinc-600 hover:bg-white/10",
                outline: "bg-transparent border-white/10 hover:border-primary/50 hover:bg-white/5",
            },
            size: {
                default: "px-7 py-1.5 text-sm",
                sm: "px-4 py-0.5 text-xs",
                lg: "px-10 py-2.5 text-base",
                xl: "px-12 py-3 text-lg",
                xxl: "px-14 py-4 text-xl",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> { neon?: boolean }

const NeonButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, neon = true, size, variant, children, ...props }, ref) => {
        const getGlowColor = () => {
            if (variant === 'secondary') return 'dark:via-secondary via-secondary';
            return 'dark:via-primary via-primary';
        };

        return (
            <button
                className={cn(buttonVariants({ variant, size }), className)}
                ref={ref}
                {...props}
            >
                <span className={cn("absolute h-px opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out inset-x-0 inset-y-0 bg-gradient-to-r w-3/4 mx-auto from-transparent to-transparent hidden", getGlowColor(), neon && "block")} />
                {children}
                <span className={cn("absolute group-hover:opacity-30 transition-all duration-500 ease-in-out inset-x-0 h-px -bottom-px bg-gradient-to-r w-3/4 mx-auto from-transparent to-transparent hidden", getGlowColor(), neon && "block")} />
            </button>
        );
    }
)

NeonButton.displayName = 'NeonButton';

export { NeonButton, buttonVariants };
