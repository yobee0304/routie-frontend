export interface MyTripsIconProps {
  size?: number
  className?: string
}

export function MyTripsIcon({ size = 16, className }: MyTripsIconProps): JSX.Element {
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
      {/* 둥근 사각형 배경 */}
      <rect x="12" y="12" width="104" height="104" rx="28"
        fill="none" stroke="url(#routieGrad)" strokeWidth="6"/>
      {/* 여행 경로 곡선 */}
      <path d="M32 84 Q56 52 84 68 Q96 76 100 52"
        fill="none" stroke="url(#routieGrad)" strokeWidth="5" strokeLinecap="round"/>
      {/* 지도 핀 (크기 20% 확대) */}
      <path d="M64 50
           C55 50 48 57 48 66
           C48 77 64 98 64 98
           C64 98 80 77 80 66
           C80 57 73 50 64 50
           Z"
        fill="url(#routieGrad)"/>
      {/* 핀 안쪽 원 */}
      <circle cx="64" cy="66" r="6" fill="#FFFFFF"/>
    </svg>
  )
}

