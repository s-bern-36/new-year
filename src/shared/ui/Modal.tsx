import { ReactNode } from "react";

export function Modal({
  children,
  label,
  onClose,
  wide = false,
}: {
  children: ReactNode;
  label: string;
  onClose?: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="overlay"
      data-nav-scope=""
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className={`modal scroll ${wide ? "wide" : ""}`}>{children}</div>
    </div>
  );
}
