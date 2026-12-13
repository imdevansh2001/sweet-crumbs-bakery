import Link from "next/link";
import type { ComponentProps } from "react";

const buttonStyles = {
  primary: "bg-cocoa text-cream hover:bg-cocoa-dark",
  secondary: "border border-cocoa text-cocoa hover:bg-beige",
  soft: "bg-blush text-cocoa hover:bg-beige",
};

type ButtonVariant = keyof typeof buttonStyles;

const baseStyles =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

// Use Button for actions, such as "Add to cart".
export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseStyles} ${buttonStyles[variant]} ${className}`}
      {...props}
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
};

// Use ButtonLink to move to another place, such as "Shop now".
export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`${baseStyles} ${buttonStyles[variant]} ${className}`}
      {...props}
    />
  );
}
