import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** shadcn/ui-style button, themed for Shree Nature. */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-forest text-cream hover:bg-forest-700 shadow-sm",
        secondary: "border border-forest/25 bg-white/70 text-forest hover:bg-white hover:border-forest/50",
        gold: "bg-gold text-forest-900 hover:bg-gold/90",
        ghost: "text-forest hover:bg-forest/5",
        link: "text-forest underline underline-offset-4 hover:text-forest-700 px-0",
        danger: "bg-danger text-white hover:bg-danger/90",
        onDark: "bg-cream text-forest hover:bg-white",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-[0.95rem]",
        lg: "h-12 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
