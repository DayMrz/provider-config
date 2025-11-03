import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QuizProvider} from './providers/QuizProvider'

import Layout from './components/Layout'
import StartScreen from './components/StartScreen'
import QuizScreen from './components/QuizScreen'
import ResultsScreen from './components/ResultsScreen'
import NoMatch from './pages/NoMatch'

function App() {

  return (
    <BrowserRouter>
      <QuizProvider>
        <Routes>
          <Route path='/' element={<Layout />}>
            <Route index element={<StartScreen />}/>
            <Route path='/quiz' element={<QuizScreen />}/>
            <Route path='/results' element={<ResultsScreen />}/>
            <Route path='*' element={<NoMatch />}/>
          </Route>
        </Routes>
      </QuizProvider>
    </BrowserRouter>
  )
}

export default App;
