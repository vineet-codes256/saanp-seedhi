import { useCallback, useState } from 'react'
import type { GameStatus } from './game/types.ts'
import { resetAiPhraseMemory } from './ai/opponent.ts'
import { HomeScreen } from './ui/HomeScreen.tsx'
import { GameScreen } from './ui/GameScreen.tsx'
import { ResultScreen } from './ui/ResultScreen.tsx'

type Screen = 'home' | 'game' | 'result'

// Top-level screen router. All state is client-side and ephemeral (no backend).
function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [result, setResult] = useState<GameStatus>('playing')
  // Bumping this key remounts GameScreen with a fresh game on every new start.
  const [gameKey, setGameKey] = useState(0)

  const startGame = useCallback(() => {
    resetAiPhraseMemory()
    setGameKey((k) => k + 1)
    setScreen('game')
  }, [])

  const handleGameEnd = useCallback((status: GameStatus) => {
    setResult(status)
    setScreen('result')
  }, [])

  if (screen === 'home') return <HomeScreen onStart={startGame} />
  if (screen === 'game') return <GameScreen key={gameKey} onGameEnd={handleGameEnd} />
  return <ResultScreen status={result} onPlayAgain={startGame} />
}

export default App
