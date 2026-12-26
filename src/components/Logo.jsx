// Verdish logo: bowl with fresh leaves, and the name.
// The same drawing is in src/app/icon.svg (browser tab icon).
export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[25px] font-bold leading-none tracking-[-0.035em]">
      <svg className="h-10 w-10 shrink-0" viewBox="0 0 100 100" aria-hidden="true">
        <rect width="100" height="100" rx="24" fill="#0b7a4b" />
        <g fill="#fff" transform="translate(15 15) scale(.7)">
          <path d="M16 53H84A34 34 0 0 1 16 53Z" />
          <path d="M48 47C27 46 22 30 24 13C42 17 50 29 48 47Z" />
          <path d="M54 47C53 33 62 24 79 24C79 39 69 47 54 47Z" />
        </g>
      </svg>
      Verdish
    </span>
  );
}
