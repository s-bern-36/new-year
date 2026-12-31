import { ButtonHTMLAttributes, forwardRef } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "ice" | "danger";
  size?: "sm" | "md" | "lg";
  initial?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  {
    variant = "ghost",
    size = "md",
    initial,
    className = "",
    children,
    onPointerEnter,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      data-nav=""
      {...(initial ? { "data-nav-initial": "" } : {})}
      className={`btn ${variant} ${size} ${className}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse")
          e.currentTarget.focus({ preventScroll: true });
        onPointerEnter?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
});
