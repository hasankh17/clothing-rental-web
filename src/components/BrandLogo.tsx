interface BrandLogoProps {
  className?: string;
  size?: number;
}

/**
 * RentMyFit "Couture Arch" emblem — a Mughal-inspired pointed arch
 * framing a minimalist hanger silhouette and terracotta-rose diamond drop.
 */
export default function BrandLogo({ className = "", size = 38 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 6C22 14 14 23 14 36V56H50V36C50 23 42 14 32 6Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 13C24.5 19.5 19 26.5 19 37V51H45V37C45 26.5 39.5 19.5 32 13Z"
        stroke="#B85D52"
        strokeWidth="1.4"
        opacity="0.85"
      />
      <path
        d="M32 23C32 21.2 33.4 19.8 35.1 19.8C36.8 19.8 38 21.1 38 22.7C38 24.4 36.2 25.4 32 27.5L19 36.5H45L32 27.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 41L34.7 44.7L32 48.4L29.3 44.7L32 41Z" fill="#B85D52" />
    </svg>
  );
}
