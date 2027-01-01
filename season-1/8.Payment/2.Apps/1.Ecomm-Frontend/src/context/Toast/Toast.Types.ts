export type ToastTone = "info" | "success" | "danger";

export interface ToastContextValue {
  message: string | null;
  tone: ToastTone;
  show: (message: string, tone?: ToastTone) => void;
  dismiss: () => void;
}
