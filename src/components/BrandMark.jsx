export default function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="520 220 160 160"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="600" cy="300" r="80" fill="currentColor" opacity=".1" />
      <circle cx="600" cy="300" r="60" fill="currentColor" opacity=".15" />
      <path d="M560 280 Q600 240 640 280 Q680 320 640 320 Q600 360 560 320 Q520 280 560 280" fill="currentColor" opacity=".9" />
    </svg>
  );
}
