interface BrandMarkProps {
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Authentic iQIBLA wordmark preserving the exact brand signature:
 * deep obsidian sans letters with the signature gold capital Q.
 */
export function BrandMark({ tone = 'dark', className = '' }: BrandMarkProps) {
  const ink = tone === 'light' ? 'text-white' : 'text-[#0C141C]';
  return (
    <span
      dir="ltr"
      className={`inline-flex items-baseline font-bold tracking-[0.06em] select-none whitespace-nowrap shrink-0 text-[20px] leading-none transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${ink} ${className}`}
      style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}
    >
      <span>i</span>
      <span className="text-[#C89E46]">Q</span>
      <span>IBLA</span>
    </span>
  );
}

/**
 * Signature delicate concentric golden arc motif echoed from the original iQibla Egypt design language.
 */
export function OrbitalArcs({
  className = '',
  variant = 'hero',
}: {
  className?: string;
  variant?: 'hero' | 'corner' | 'footer';
}) {
  if (variant === 'corner') {
    return (
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        <circle cx="400" cy="0" r="240" stroke="rgba(200,158,70,0.22)" strokeWidth="1" />
        <circle cx="400" cy="0" r="340" stroke="rgba(200,158,70,0.12)" strokeWidth="1" />
      </svg>
    );
  }

  if (variant === 'footer') {
    return (
      <svg
        viewBox="0 0 1440 420"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        <circle cx="110" cy="410" r="340" stroke="rgba(200,158,70,0.22)" strokeWidth="1" />
        <circle cx="1360" cy="420" r="290" stroke="rgba(200,158,70,0.18)" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1200 720"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle cx="600" cy="360" r="390" stroke="rgba(200,158,70,0.22)" strokeWidth="1" />
      <circle cx="600" cy="360" r="520" stroke="rgba(200,158,70,0.11)" strokeWidth="1" />
    </svg>
  );
}
