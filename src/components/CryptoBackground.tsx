/** 轻量静态背景，避免动画拖慢滚动与刷新 */
export function CryptoBackground() {
  return (
    <div className="crypto-bg" aria-hidden>
      <div className="crypto-bg__grid" />
      <div className="crypto-bg__orb crypto-bg__orb--a" />
      <div className="crypto-bg__orb crypto-bg__orb--b" />
      <svg className="crypto-bg__nodes" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <g stroke="rgba(167,243,208,0.22)" strokeWidth="1" fill="none">
          <path d="M80 120 L260 180 L420 90 L610 210 L780 140 L980 220" />
          <path d="M140 420 L320 360 L500 480 L700 390 L900 470 L1080 400" />
          <path d="M260 180 L320 360 M420 90 L500 480 M610 210 L700 390 M780 140 L900 470" />
        </g>
        <g fill="#a7f3d0">
          {[
            [80, 120], [260, 180], [420, 90], [610, 210], [780, 140], [980, 220],
            [140, 420], [320, 360], [500, 480], [700, 390], [900, 470], [1080, 400],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" opacity={0.65} />
          ))}
        </g>
      </svg>
    </div>
  )
}
