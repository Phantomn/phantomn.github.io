import en from '@/data/portfolio.json'
import ko from '@/data/portfolio.ko.json'

/** 경력, 사례, 훈련 기록. 두 언어 모두 생성기가 data/source 에서 만들고 구조가 같다. */
export const getPortfolio = (locale: string): typeof en => (locale === 'ko' ? ko : en)
