export interface FavoritesIconProps {
  size?: number
  className?: string
}

export function FavoritesIcon({ size = 16, className }: FavoritesIconProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="routieGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3BA8FF"/>
          <stop offset="100%" stopColor="#7C5CFF"/>
        </linearGradient>
      </defs>
      {/* 둥근 사각형 테두리 */}
      <rect x="12" y="12" width="104" height="104" rx="28"
        fill="none" stroke="url(#routieGrad)" strokeWidth="6"/>
      {/* 별 (단일 상징, 균형 중심) */}
      <path d="
        M64 40
        L72 58
        L92 60
        L76 72
        L82 92
        L64 82
        L46 92
        L52 72
        L36 60
        L56 58
        Z"
        fill="url(#routieGrad)"/>
    </svg>
  )
}

