import { useCallback, useState, useMemo, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { CATEGORY_API, DIFFICULTIES, QUIZ_AMOUNT, QUIZ_API_BASE } from "../config"
import { decodeText, shuffleArray } from "../utils/index"
import { QuizContext, initialState } from "./QuizContext"

export const QuizProvider = ({ children }) => {
  const [state, setState] = useState(initialState)
  const navigate = useNavigate()

  const currentQuestion = state.questions[state.currentQuestionIndex]
  const percentage = state.score > 0 ? ((state.score / QUIZ_AMOUNT) * 100).toFixed(1): 0

  const updateConfig = useCallback((key, value) => {
    setState(prev => ({
      ...prev,
      config: { ...prev.config, [key]: value }
    }))
  }, [])

  const resetQuiz = useCallback(async () => {
      setState(initialState)
      // navigate('/')
  }, [])

  const restartQuiz = useCallback(() => {
    if (state.questions.length === 0) return

    setState(prev => ({
      ...prev,
      status: 'quiz',
      currentQuestionIndex: 0,
      score: 0,
    }))
    navigate('quiz')
  }, [state.questions, navigate])

  const fetchQuestions = useCallback(async () => {
    if (!state.config.categoryId) return

    setState(prev => ({ ...prev, status: 'loading', error: null }))

    const { categoryId, difficulty } = state.config
    const apiEndpoint = `${QUIZ_API_BASE}&category=${categoryId}&difficulty=${difficulty}`

    try {
      const response = await fetch(apiEndpoint)
      if (!response.ok) throw new Error('oh! We failed to fetch questions :(. Check network')
      
      const data = await response.json()

      if (data.response_code !== 0 || data.results.length === 0) {
        const errorMessage = data.response_code === 1
          ? 'hey! we dont have enough questions for this difficulty. try a different category please!!'
          : ' :( unknown API error occurred'
        throw new Error(errorMessage)
      }

      const processedQuestions = data.results.map(q => {
        const correct = decodeText(q.correct_answer)
        const incorrect = q.incorrect_answers.map(decodeText)
        const allAnswers = shuffleArray([correct, ...incorrect])
        return {
          question: decodeText(q.question),
          correct_answer: correct,
          all_answers: allAnswers
        }
      })

      setState(prev => ({
        ...prev,
        status: 'quiz',
        questions: processedQuestions,
        currentQuestionIndex: 0,
        score: 0,
      }))
      navigate('/quiz')
    } catch (error) {
      console.error('quiz fetch error:', error.message)
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error.message
      }))
      navigate('/')
    }
  }, [state.config, navigate])

  const handleAnswer = useCallback((answer) => {
    if (!currentQuestion || currentQuestion.selectedAnswer) return

    const isCorrect = answer === currentQuestion.correct_answer

    setState(prev => {
      let newScore = prev.score
      if (isCorrect) {
        newScore += 1
      }

      const questionToUpdate = prev.questions[prev.currentQuestionIndex]
    
      const updatedQuestions = [...prev.questions]

      updatedQuestions[prev.currentQuestionIndex] = {
        ...questionToUpdate,
        selectedAnswer: answer,
        isCorrect: isCorrect
      }

      return {
        ...prev,
        score: newScore,
        questions: updatedQuestions
      }
    })
  }, [currentQuestion])

  useEffect(() => {
    if(state.status === 'results') {
      navigate('results')
    } else if (state.status === 'start' || state.status === 'error') {
      navigate('/')
    }
  }, [state.status, navigate])

  const nextQuestion = useCallback(() => {
    const nextIndex = state.currentQuestionIndex + 1

    if (nextIndex < QUIZ_AMOUNT) {
      setState(prev => ({ ...prev, currentQuestionIndex: nextIndex}))
    } else {
      setState(prev => ({ ...prev, status: 'results' }))
      // navigate('/results')
    }
  }, [state.currentQuestionIndex])

  const value = useMemo(() => ({
    ...state,
    currentQuestion,
    percentage,
    updateConfig,
    fetchQuestions,
    handleAnswer,
    nextQuestion,
    resetQuiz,
    restartQuiz,
    DIFFICULTIES,
    QUIZ_AMOUNT,
    CATEGORY_API,
  }), [state, currentQuestion, percentage, fetchQuestions, resetQuiz, restartQuiz, handleAnswer, nextQuestion, updateConfig])

  return (
    <QuizContext.Provider value={value}>
      {children}
    </QuizContext.Provider>
  )
}
