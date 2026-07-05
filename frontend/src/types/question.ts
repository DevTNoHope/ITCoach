export type QuestionType = 'mcq' | 'true-false' | 'multi-select' | 'essay'

export interface BilingualText {
  vi: string
  en: string
}

export interface Question {
  id: string
  topicId: string
  type: QuestionType
  question: BilingualText
  options?: BilingualText[]
  correctAnswers: number[]
  explanation: BilingualText
  keywords?: BilingualText[] // for essay evaluation
}
