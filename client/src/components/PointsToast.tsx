import { useState, useEffect, useCallback } from "react";

type Toast = { id: number; text: string };

let toastId = 0;
const listeners: Set<(t: Toast) => void> = new Set();

export function showPointsToast(text: string) {
  const t: Toast = { id: ++toastId, text };
  listeners.forEach(fn => fn(t));
}

export default function PointsToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((t: Toast) => {
    setToasts(prev => [...prev, t]);
    setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== t.id));
    }, 3000);
  }, []);

  useEffect(() => {
    listeners.add(addToast);
    return () => { listeners.delete(addToast); };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div style={{ position: "fixed", top: 16, right: 16, zIndex: 10000, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} className="points-toast">
          <span style={{ color: "#16a34a", fontWeight: 700 }}>✨</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}
