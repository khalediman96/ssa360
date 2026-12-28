import { cn } from "@/lib/utils/cn";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "danger"
  | "icon";

const variantClass: Record<Variant, string> = {
  primary: "ssa-btn--primary",
  secondary: "ssa-btn--secondary",
  outline: "ssa-btn--outline",
  ghost: "ssa-btn--ghost",
  link: "ssa-btn--link",
  danger: "ssa-btn--danger",
  icon: "ssa-btn--ghost p-2",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={cn("ssa-btn", variantClass[variant], className)}
      {...props}
    />
  );
}