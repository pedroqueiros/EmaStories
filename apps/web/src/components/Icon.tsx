const paths = {
  close: "M18 6L6 18M6 6l12 12",
  back: "M15 18l-6-6 6-6",
  next: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12l5 5 9-10",
  speaker: "M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6",
  muted: "M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 3V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",
  keyboard: "M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  library: "M5 4h5v16H5zM12 4h3l4 16h-3z",
  gallery: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M9 9h.01",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  play: "M8 5l11 7-11 7z",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  edit: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3",
  plus: "M12 5v14M5 12h14",
  bookmark: "M6 4h12v17l-6-4-6 4z",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 24, fill }: { name: IconName; size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ?? "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
