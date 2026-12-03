export function StaticHeartFallback() {
  return (
    <div className="hero__heart-stage" data-testid="hero-heart-fallback">
      <svg
        viewBox="0 0 240 240"
        width="240"
        height="240"
        role="img"
        aria-label="Stylized translucent rose heart emblem"
      >
        <defs>
          <linearGradient id="bd-heart-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5C6D2" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#E88BA5" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#65152C" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M120 202C120 202 32 146 32 82C32 52.7 55.7 29 85 29C103.5 29 114.2 38.4 120 49.5C125.8 38.4 136.5 29 155 29C184.3 29 208 52.7 208 82C208 146 120 202 120 202Z"
          fill="url(#bd-heart-grad)"
          stroke="rgba(255, 243, 237, 0.45)"
          strokeWidth="2.5"
        />
        <path
          d="M127 56L109 102L134 118L111 174"
          fill="none"
          stroke="#380D1C"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default StaticHeartFallback;
