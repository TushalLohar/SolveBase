// gtag() is defined by the Google tag snippet in src/routes/__root.tsx (production only).
interface Window {
  gtag?: (...args: unknown[]) => void;
}
