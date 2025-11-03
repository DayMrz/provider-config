import { createContext, useContext } from "react"

export const initialState = {
  status: 'start',
  questions: [],
  score: 0,
  currentQuestionIndex: 0,
  config: {
    categoryId: '',
    difficulty: 'medium',
  },
  error: null,
}

export const QuizContext = createContext()

export const useQuiz = () => useContext(QuizContext)