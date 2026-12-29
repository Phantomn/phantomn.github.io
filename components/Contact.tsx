import { useTranslations } from 'next-intl'
import { cut } from '@/components/Cut'
import portfolio from '@/data/portfolio.json'

export default function Contact() {
  const t = useTranslations('about')
  const { email } = portfolio.personal
  return (
    <section id="contact" className="section-padding container-max pt-[24svh]">
      <h2 className="text-[clamp(2.4rem,7.4vw,7.5rem)] font-extrabold leading-[1.1] tracking-[-0.04em]">
        {t.rich('ask', { cut })}
      </h2>
      <a
        href={`mailto:${email}`}
        className="mt-10 inline-block break-all border-b-2 border-fg text-[clamp(1.25rem,3.2vw,3rem)] font-extralight leading-tight transition-[font-weight] duration-300 hover:font-bold focus-visible:font-bold"
      >
        {email}
      </a>
      <p className="mt-6 max-w-[34em] text-muted">{t('askNote')}</p>
    </section>
  )
}
