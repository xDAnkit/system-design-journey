/**
 * Layer: context > Toast
 * Purpose: app wide short lived feedback message
 * Used by: App, cart and profile actions
 */

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ToastContextValue, ToastTone } from "./Toast.Types";

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION = 3200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<{
    message: string;
    tone: ToastTone;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function show(message: string, tone: ToastTone = "info") {
    if (timer.current) clearTimeout(timer.current);
    setCurrent({ message, tone });
    timer.current = setTimeout(() => {
      setCurrent(null);
    }, TOAST_DURATION);
  }

  function dismiss() {
    if (timer.current) clearTimeout(timer.current);
    setCurrent(null);
  }

  const value: ToastContextValue = {
    message: current?.message ?? null,
    tone: current?.tone ?? "info",
    show,
    dismiss,
  };

  return <ToastContext value={value}>{children}</ToastContext>;
}

// A context module exports a provider and its hook on purpose.
// oxlint-disable-next-line react/only-export-components
export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider");
  return value;
}
