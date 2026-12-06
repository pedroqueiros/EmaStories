/** Placeholder mascot: coral speech bubble with a smile. Final artwork still to be drawn. */
export function Mascot({ size = 96 }: { size?: number }) {
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} aria-hidden="true">
      <path d="M48 10C26 10 10 25 10 44s16 34 38 34c4 0 8-.5 11-1.5L76 88l-3-17c8-6 13-14 13-27C86 25 70 10 48 10z" fill="#F08A66" stroke="#1E2A38" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="36" cy="40" r="4" fill="#1E2A38" />
      <circle cx="60" cy="40" r="4" fill="#1E2A38" />
      <path d="M34 54c4 8 24 8 28 0" fill="none" stroke="#1E2A38" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
