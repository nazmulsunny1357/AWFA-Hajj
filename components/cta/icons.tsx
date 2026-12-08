import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function PhoneIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M5 4.75A1.75 1.75 0 0 1 6.75 3h1.7c.8 0 1.5.54 1.7 1.31l.68 2.63a1.75 1.75 0 0 1-.64 1.84l-1.27.98a14.1 14.1 0 0 0 6.02 6.02l.98-1.27a1.75 1.75 0 0 1 1.84-.64l2.63.68A1.75 1.75 0 0 1 21.7 16.3v1.7A1.75 1.75 0 0 1 19.95 19.75h-.7C10.14 19.75 4.25 13.86 4.25 4.75V4.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M20.25 11.6a8.25 8.25 0 0 1-8.25 8.25 8.7 8.7 0 0 1-3.78-.86L3 20.25l1.26-4.48a8.2 8.2 0 0 1-1.26-4.17 8.25 8.25 0 1 1 17.25 0Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M8 11.75h.01M12 11.75h.01M16 11.75h.01"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" {...props}>
      <path
        fill="currentColor"
        d="M16.02 3a12.94 12.94 0 0 0-11.1 19.6L3 29l6.58-1.72A12.94 12.94 0 1 0 16.02 3Zm0 23.54c-2.03 0-4.02-.55-5.77-1.59l-.41-.24-3.9 1.02 1.04-3.8-.27-.42a10.58 10.58 0 1 1 9.31 5.03Zm5.81-7.92c-.32-.16-1.91-.94-2.2-1.05-.3-.1-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.26-.19.22-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.58-.95-.84-1.59-1.88-1.78-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.22.05-.4-.03-.56-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.69 0 1.58 1.16 3.11 1.32 3.33.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.91-.78 2.18-1.53.27-.75.27-1.4.19-1.53-.08-.14-.3-.22-.62-.38Z"
      />
    </svg>
  );
}
