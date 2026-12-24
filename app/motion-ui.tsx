"use client";
import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
export { PageSkeleton, RowsSkeleton } from "./ui/skeleton";
export function Ripple({
  label = "Carregando",
  small = false,
}: {
  label?: string;
  small?: boolean;
}) {
  return (
    <span
      className={`ripple-loader ${small ? "ripple-small" : ""}`}
      role="status"
      aria-label={label}
    >
      <span aria-hidden="true" />
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </span>
  );
}
export function Notification({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(message);
  const [visible, setVisible] = useState(!!message);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (message) {
        setShown(message);
        setVisible(true);
      } else setVisible(false);
    }, 0);
    const removal = !message ? setTimeout(() => setShown(""), 360) : null;
    return () => {
      clearTimeout(timer);
      if (removal) clearTimeout(removal);
    };
  }, [message]);
  if (!shown) return null;
  return (
    <div
      className={`wzy-notification ${visible ? "notification-visible" : ""}`}
    >
      <span className="notification-icon">
        <Bell size={18} />
      </span>
      <div className="notification-copy">
        <small>
          WZY <span>· agora</span>
        </small>
        <p role="status" aria-live="polite" aria-atomic="true">
          {shown}
        </p>
      </div>
      <button aria-label="Fechar aviso" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}
