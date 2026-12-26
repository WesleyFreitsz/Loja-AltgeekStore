import type { ReactNode } from "react";

interface IconProps {
  className?: string;
}

function Icon({ className = "size-7", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function BagIcon({ className = "size-9" }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M17 17C17 5 31 5 31 17" fill="none" stroke="#56158f" strokeWidth="2.6" />
      <path d="M9.5 15h29l1.5 5H8z" fill="#5d1a4c" />
      <path d="M8 19.5h32l2.3 22.8a2 2 0 0 1-2 2.2H7.7a2 2 0 0 1-2-2.2z" fill="#ff9ccd" stroke="#2c0051" strokeWidth="2" strokeLinejoin="round" />
      <path d="M34 19.5h6l2.3 22.8a2 2 0 0 1-2 2.2H36z" fill="#b0145a" fillOpacity=".25" />
      <path d="M20 27h3v2h2v-2h3v2h2v4h-2v2h-2v2h-4v-2h-2v-2h-2v-4h2z" fill="#fff" />
    </svg>
  );
}

export const UserIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="16" cy="11" r="5.5" />
    <path d="M5.5 27c1-6.5 5-9 10.5-9s9.5 2.5 10.5 9" />
  </Icon>
);

export const PanelIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 9h22M5 16h22M5 23h22" />
    <path d="M11 6v6M21 13v6M14 20v6" />
  </Icon>
);

export const NewTabIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M13 7H6v19h19v-7M18 5h9v9M27 5L15 17" />
  </Icon>
);

export const ReceiptIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M8 4h16v24l-4-3-4 3-4-3-4 3zM12 11h8M12 16h8" />
  </Icon>
);

export const PaidIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M16 4l12 12-12 12L4 16zM11.5 16.5l3 3 6-6.5" />
  </Icon>
);

export const TruckIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 22H3V8h16v14h-6M19 12h6l4 5v5h-2M19 22h1" />
    <circle cx="9.5" cy="23" r="2.8" />
    <circle cx="23.5" cy="23" r="2.8" />
  </Icon>
);

export const BoxIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 10l12-6 12 6v13l-12 6-12-6zM4 10l12 6 12-6M16 16v13" />
  </Icon>
);
