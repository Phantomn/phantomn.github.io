import { useTranslations } from 'next-intl'
import type { SceneId } from '@/lib/scene/art'

const KEYS: Partial<Record<SceneId, string[]>> = {
  'apex-2026': ['real', 'fake'],
  hacksium: ['satellite', 'ship', 'port', 'office'],
}

/** Labels written inside a picture, in the page's language. */
export function useSceneWords() {
  const t = useTranslations('scenes')
  return (id: SceneId) => (KEYS[id] ?? []).map((key) => t(`${id}.${key}`))
}
