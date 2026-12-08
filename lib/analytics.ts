export type AnalyticsEvent =
  | "call_click"
  | "whatsapp_click"
  | "booking_submit"
  | "chat_opened"
  | "talbiyah_toggled";

declare global {
  interface Window {
    plausible?: (event: AnalyticsEvent) => void;
  }
}

export function track(event: AnalyticsEvent): void {
  if (
    !process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ||
    typeof window === "undefined"
  ) {
    return;
  }

  window.plausible?.(event);
}
