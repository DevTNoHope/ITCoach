export type Category =
  | 'all'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'architecture'
  | 'database'
  | 'messaging'
  | 'devops'
  | 'ai'
  | 'skills'

export interface Topic {
  id: string
  name: string
  slug: string
  emoji: string
  count: number
  category: Category
  isNew?: boolean
  isLarge?: boolean
}
