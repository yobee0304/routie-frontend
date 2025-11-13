export interface RecommendationsIconProps {
  size?: number
  className?: string
}

export function RecommendationsIcon({ size = 16, className }: RecommendationsIconProps): JSX.Element {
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
      {/* 지도 핀 (추천 여행지의 기본 형태) */}
      <path d="
        M64 38
        C52 38 44 47 44 58
        C44 72 64 98 64 98
        C64 98 84 72 84 58
        C84 47 76 38 64 38
        Z" 
        fill="url(#routieGrad)"/>
      {/* 핀 내부의 원 (여행지 중심) */}
      <circle cx="64" cy="60" r="8" fill="#FFFFFF" opacity="0.95"/>
      {/* 반짝임 효과 */}
      <path d="M90 36 L92 44 L100 46 L92 48 L90 56 L88 48 L80 46 L88 44 Z" fill="url(#routieGrad)" opacity="0.9"/>
      <circle cx="84" cy="32" r="3" fill="url(#routieGrad)" opacity="0.8"/>
      <circle cx="96" cy="38" r="2" fill="url(#routieGrad)" opacity="0.8"/>
    </svg>
  )
}

