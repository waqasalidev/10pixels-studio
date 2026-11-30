/**
 * Geometric P I X Ξ L S vector wordmark (with 3-bar E).
 */
export default function PixelsWordmark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* P */}
      <path d="M10 38V6H28C35.2 6 40 10.4 40 17C40 23.6 35.2 28 28 28H16V38H10ZM16 22.5H27.5C31.5 22.5 34 20.3 34 17C34 13.7 31.5 11.5 27.5 11.5H16V22.5Z" fill="currentColor" />
      {/* I */}
      <rect x="74" y="6" width="6.5" height="32" fill="currentColor" />
      {/* X */}
      <path d="M114 6H121.5L132 19.2L142.5 6H150L135.8 22L150.5 38H143L132 24.8L121 38H113.5L128.2 22L114 6Z" fill="currentColor" />
      {/* E (3 horizontal bars) */}
      <rect x="178" y="6" width="30" height="5.5" fill="currentColor" />
      <rect x="178" y="19.2" width="26" height="5.5" fill="currentColor" />
      <rect x="178" y="32.5" width="30" height="5.5" fill="currentColor" />
      {/* L */}
      <path d="M236 6H242.5V32.5H264V38H236V6Z" fill="currentColor" />
      {/* S */}
      <path d="M294 28.5C294.5 31.8 297.8 33.4 302.2 33.4C306.4 33.4 309.2 31.8 309.2 29.1C309.2 26.5 306.8 25.3 301.2 24.3C294.2 23 289.2 21 289.2 14.6C289.2 9.1 294.2 5.4 301.6 5.4C308.8 5.4 313.8 8.7 314.5 14.2H308.2C307.6 11.5 305.1 10.2 301.5 10.2C297.6 10.2 295.3 11.7 295.3 14.2C295.3 16.7 297.7 17.8 303.2 18.8C310.2 20.1 315.4 22.1 315.4 28.7C315.4 34.7 310.1 38.4 302.1 38.4C293.8 38.4 288.4 34.8 287.8 28.5H294Z" fill="currentColor" />
    </svg>
  );
}
