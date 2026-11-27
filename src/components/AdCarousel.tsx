import { useEffect, useMemo, useRef, useState } from 'react'

const BASE = import.meta.env.BASE_URL

type Ad = { src: string; title: string; subtitle: string }

const ADS: Ad[] = [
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
  { src: `${BASE}ads/ad-11.jpg`, title: '稳定币通道', subtitle: '出入金与结算效率升级' },
  { src: `${BASE}ads/ad-12.jpg`, title: '合约风险课', subtitle: '杠杆 · 强平 · 资金费率入门' },
  { src: `${BASE}ads/ad-13.jpg`, title: '链上数据周报', subtitle: '巨鲸动向与交易所净流' },
  { src: `${BASE}ads/ad-14.jpg`, title: 'NFT 实用潮', subtitle: '票务 · 会员 · 实物权益' },
  { src: `${BASE}ads/ad-15.jpg`, title: 'GameFi 新图', subtitle: '可玩性与代币经济再平衡' },
  { src: `${BASE}ads/ad-16.jpg`, title: '跨链聚合器', subtitle: '一键路由即将公测' },
  { src: `${BASE}ads/ad-17.jpg`, title: '机构级托管', subtitle: '冷热分离与多重签名方案' },
  { src: `${BASE}ads/ad-18.jpg`, title: '支付结算网', subtitle: '商户收币与自动兑付' },
  { src: `${BASE}ads/ad-19.jpg`, title: '挖矿/节点季', subtitle: '基础设施工具包上线' },
  { src: `${BASE}ads/ad-20.jpg`, title: '合规专区', subtitle: '牌照动态与区域提醒' },
]

export function AdCarousel() {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)
  const rootRef = useRef<HTMLElement | null>(null)
  const touchPause = useRef(false)

  const current = ADS[index]!
  const next = ADS[(index + 1) % ADS.length]!
  const prev = ADS[(index - 1 + ADS.length) % ADS.length]!

  // 预加载相邻图，不全量挂载 20 张
  useEffect(() => {
    ;[next.src, prev.src].forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [next.src, prev.src])

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    const id = window.setInterval(() => {
      if (touchPause.current || document.hidden) return
      setIndex((i) => (i + 1) % ADS.length)
    }, 2000)
    return () => window.clearInterval(id)
  }, [visible])

  const dots = useMemo(() => ADS.map((ad, i) => ({ key: ad.src, i })), [])

  return (
    <section
      ref={rootRef}
      className="ad-carousel"
      aria-label="推广轮播"
      onTouchStart={() => {
        touchPause.current = true
      }}
      onTouchEnd={() => {
        window.setTimeout(() => {
          touchPause.current = false
        }, 1200)
      }}
      onMouseEnter={() => {
        touchPause.current = true
      }}
      onMouseLeave={() => {
        touchPause.current = false
      }}
    >
      <div className="ad-carousel__frame">
        <img
          key={current.src}
          className="ad-carousel__img is-active"
          src={current.src}
          alt={current.title}
          width={800}
          height={600}
          decoding="async"
          fetchPriority="high"
        />
        <div className="ad-carousel__overlay">
          <span className="ad-carousel__tag">
            广告 · {index + 1}/{ADS.length}
          </span>
          <h2>{current.title}</h2>
          <p>{current.subtitle}</p>
        </div>
      </div>
      <div className="ad-carousel__dots" role="tablist" aria-label="广告分页">
        {dots.map(({ key, i }) => (
          <button
            key={key}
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
