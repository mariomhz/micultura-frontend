const PATHS = {
  search: "M15 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1.6 4.4L18 18",
  left: "M18 10H2m6-6-6 6 6 6",
  right: "M2 10h16m-6-6 6 6-6 6",
  out: "M6 14 15 5M7 5h8v8",
  close: "m4 4 12 12M16 4 4 16",
  menu: "M2 7h16M2 13h16",
  save: "M5 2.5h10V17l-5-4-5 4Z",
  ask: "M10 2c.6 4.7 3.3 7.4 8 8-4.7.6-7.4 3.3-8 8-.6-4.7-3.3-7.4-8-8 4.7-.6 7.4-3.3 8-8Z",
} as const;

export default function Icon({ name, filled = false }: { name: keyof typeof PATHS; filled?: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
