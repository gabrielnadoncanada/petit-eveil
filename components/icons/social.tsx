import type { SVGProps } from "react";

// Lucide dropped brand glyphs, so the three networks we link to live here.

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M14.8 8.4h2.4V5.2h-2.4c-2 0-3.6 1.6-3.6 3.6v1.8H8.8v3.2h2.4v7h3.2v-7h2.4l.6-3.2h-3V8.8c0-.2.2-.4.4-.4Z" />
    </svg>
  );
}

export function PinterestIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.6 21c-.5-1.6-.2-3.4.1-4.7l1.3-5.3" />
      <path d="M8.6 10.6c0-2.2 1.8-4 4.2-4 2.2 0 3.8 1.5 3.8 3.7 0 2.6-1.4 4.6-3.4 4.6-1 0-1.8-.8-1.5-1.9" />
    </svg>
  );
}

export const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  Pinterest: PinterestIcon,
} as const;
