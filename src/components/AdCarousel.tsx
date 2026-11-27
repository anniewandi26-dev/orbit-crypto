import { useEffect, useState } from 'react'

const BASE = import.meta.env.BASE_URL

const ADS = [
  { src: `${BASE}ads/ad-01.jpg`, title: '比特币行情周', subtitle: '追踪 BTC 波动与全球流动性' },
  { src: `${BASE}ads/ad-02.jpg`, title: '以太坊生态季', subtitle: 'L2 · DeFi · 新协议速览' },
  { src: `${BASE}ads/ad-03.jpg`, title: 'Solana 加速带', subtitle: '高性能链上应用即将上线' },
  { src: `${BASE}ads/ad-04.jpg`, title: 'RWA 资产周', subtitle: '代币化国债与真实收益专题' },
  { src: `${BASE}ads/ad-05.jpg`, title: '新币即将上市', subtitle: '关注首发流动性与解锁节奏' },
  { src: `${BASE}ads/ad-06.jpg`, title: '加密消费卡', subtitle: '稳定币支付与返现权益预告' },
  { src: `${BASE}ads/ad-07.jpg`, title: 'DeFi 金库精选', subtitle: '收益策略上线提醒（非投资建议）' },
  { src: `${BASE}ads/ad-08.jpg`, title: 'AI 交易助手', subtitle: '智能看板与情绪雷达内测' },
  { src: `${BASE}ads/ad-09.jpg`, title: 'Layer2 扩容潮', subtitle: '跨链桥与低 Gas 体验升级' },
  { src: `${BASE}ads/ad-10.jpg`, title: 'Meme 热度榜', subtitle: '短线情绪与成交量雷达' },
]

export function AdCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % ADS.length)
    }, 2000)
    return () => window.clearInterval(id)
  }, [paused])

  const current = ADS[index]!

  return (
    <section
      className="ad-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      aria-label="推广轮播"
    >
      <div className="ad-carousel__frame">
        {ADS.map((ad, i) => (
          <img
            key={ad.src}
            className={`ad-carousel__img ${i === index ? 'is-active' : ''}`}
            src={ad.src}
            alt={ad.title}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="ad-carousel__overlay">
          <span className="ad-carousel__tag">广告 · {index + 1}/{ADS.length}</span>
          <h2>{current.title}</h2>
          <p>{current.subtitle}</p>
        </div>
      </div>
      <div className="ad-carousel__dots" role="tablist" aria-label="广告分页">
        {ADS.map((ad, i) => (
          <button
            key={ad.src}
            type="button"
            className={`ad-carousel__dot ${i === index ? 'is-active' : ''}`}
            aria-label={`第 ${i + 1} 张`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  )
}
