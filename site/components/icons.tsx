// Icons. The chevrons, check, share, link, menu, close and globe come from
// Cachety's shell; the others are Lucide icons (https://lucide.dev, ISC
// License), the same set the room's own screens use.

type IconProps = { className?: string };

function Stroke({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/**
 * The Croom mark: a C-shaped room and its status dot (the paths of
 * src/croom/control/static/croom.svg). On the light site the room is drawn in
 * ink; `tone="white"` is for dark bands. The dot is always the "free" green.
 */
export const Logo = ({ className, tone = "ink" }: IconProps & { tone?: "ink" | "white" }) => (
  <svg className={className} viewBox="12 42 456 456" aria-hidden>
    <path
      fill={tone === "white" ? "#ffffff" : "#001636"}
      d="M460,185 L460,170 A120,120 0 0 0 340,50 L140,50 A120,120 0 0 0 20,170 L20,370 A120,120 0 0 0 140,490 L340,490 A120,120 0 0 0 460,370 L460,355 L372,355 L372,370 A32,32 0 0 1 340,402 L140,402 A32,32 0 0 1 108,370 L108,170 A32,32 0 0 1 140,138 L340,138 A32,32 0 0 1 372,170 L372,185 Z"
    />
    <circle fill="#1fa971" cx="416" cy="270" r="46" />
  </svg>
);

export const ChevronDownIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M6 9l6 6 6-6" />
  </Stroke>
);

export const CheckIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M5 12l5 5L20 6" />
  </Stroke>
);

export const ShieldIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </Stroke>
);

export const EyeIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </Stroke>
);

export const ShareIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </Stroke>
);

export const LinkIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
  </Stroke>
);

export const CloseIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M18 6L6 18M6 6l12 12" />
  </Stroke>
);

/**
 * "left" and "right" follow the reading direction: in Arabic or Persian
 * (dir="rtl") the arrow is flipped ("next" points to the left).
 */
export const ChevronIcon = ({
  className,
  direction,
}: IconProps & { direction: "left" | "right" }) => (
  <Stroke className={`rtl:-scale-x-100 ${className ?? ""}`}>
    {direction === "left" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
  </Stroke>
);

export const MenuIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Stroke>
);

export const UserOffIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7 1.4 0 2.7.3 3.8.8" />
    <path d="M17 17l4 4M21 17l-4 4" />
  </Stroke>
);

export const CodeIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M8 6l-6 6 6 6M16 6l6 6-6 6" />
  </Stroke>
);

export const GlobeIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" />
  </Stroke>
);

// ---- Lucide ------------------------------------------------------------------

export const GithubIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </Stroke>
);

export const CloudOffIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="m2 2 20 20" />
    <path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193" />
    <path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07" />
  </Stroke>
);

export const KeyIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
    <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
  </Stroke>
);

export const TvIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <rect width="20" height="15" x="2" y="7" rx="2" ry="2" />
    <polyline points="17 2 12 7 7 2" />
  </Stroke>
);

export const DashboardIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <rect width="7" height="9" x="3" y="3" rx="1" />
    <rect width="7" height="5" x="14" y="3" rx="1" />
    <rect width="7" height="9" x="14" y="12" rx="1" />
    <rect width="7" height="5" x="3" y="16" rx="1" />
  </Stroke>
);

export const MessageIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Stroke>
);

export const AlertIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </Stroke>
);

export const CircleCheckIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </Stroke>
);

export const ClockIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Stroke>
);

export const WrenchIcon = ({ className }: IconProps) => (
  <Stroke className={className}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </Stroke>
);

/** The French flag (the project was started in France). Its own colors, not the site's. */
export const Flag = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="1" height="2" fill="#0055a4" />
    <rect width="1" height="2" x="1" fill="#ffffff" />
    <rect width="1" height="2" x="2" fill="#ef4135" />
  </svg>
);
