export const BRICK_COLORS = ['#d01012', '#0055bf', '#f2cd37', '#237841', '#ffffff', '#1b2a34'] as const

export default function BrickIcon({ color = BRICK_COLORS[0], size = 32 }: { color?: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 30" width={size} height={size * 0.75} aria-hidden="true" style={{ flex: 'none' }}>
      <rect x="7" y="1" width="9" height="7" rx="1.5" fill={color} />
      <rect x="24" y="1" width="9" height="7" rx="1.5" fill={color} />
      <rect x="1" y="6" width="38" height="23" rx="3" fill={color} />
      <rect x="1" y="21" width="38" height="8" rx="3" fill="#000" opacity="0.18" />
      <rect x="1" y="6" width="38" height="23" rx="3" fill="none" stroke="#000" strokeOpacity="0.25" />
    </svg>
  )
}
