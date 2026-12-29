import { useTranslations } from 'next-intl'
import { cut } from '@/components/Cut'

/** The front page. Its picture, the router, is drawn by the Stage behind it. */
export default function Hero() {
  const t = useTranslations('hero')
  return (
    <section
      id="home"
      data-hero
      className="pointer-events-none relative pt-[46svh] lg:h-[190svh] lg:pt-0"
    >
      <div className="section-padding container-max flex min-h-[54svh] flex-col gap-6 pb-10 pt-6 lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:justify-between lg:pb-[4svh] lg:pt-[9svh]">
        <div className="order-2 max-w-[27rem] lg:order-1">
          <p className="pointer-events-auto text-lg leading-relaxed text-fg lg:text-xl lg:leading-relaxed">
            {t('lead')}
          </p>
          <p className="mt-5 text-sm text-muted">{t('hint')}</p>
        </div>
        <h1 className="order-1 -ml-[0.04em] whitespace-nowrap text-[clamp(3rem,19.5vw,11rem)] font-extrabold leading-none tracking-[-0.045em] text-fg max-lg:whitespace-normal lg:order-2 lg:text-[min(13.4vw,30svh)] lg:opacity-[calc(1-var(--leaving,0))]">
          <span className="pointer-events-auto">{t.rich('title', { cut })}</span>
        </h1>
      </div>
    </section>
  )
}
