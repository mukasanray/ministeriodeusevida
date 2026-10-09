import type { SVGProps } from 'react';

export function PrayerHands(props: SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M12 3v12l-5 5-4-3 4-5 2-8c.3-1.3 3-2.3 3-1Z" />
    <path d="M12 3v12l5 5 4-3-4-5-2-8c-.3-1.3-3-2.3-3-1Z" />
    <path d="m7 12 2-3M17 12l-2-3M3 17l-1 2 4 3 1-2M21 17l1 2-4 3-1-2" />
  </svg>;
}