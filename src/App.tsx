import TodoPage from './features/todos/TodoPage'
import ErrorBoundary from './shared/components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <TodoPage />
    </ErrorBoundary>
  )
}

export default App
