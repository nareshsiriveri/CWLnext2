import { cn } from "@/lib/cn";
import { forwardRef, type ButtonHTMLAttributes } from "react";

type ButtonVariant =
  | "primary"
  | "accent"
  | "ghost"
  | "success"
  | "warn"
  | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  accent: "btn-accent",
  ghost: "btn-ghost",
  success: "btn-success",
  warn: "btn-warn",
  danger: "btn-danger",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "ghost", className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn("btn", variantClass[variant], className)}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export default Button;
