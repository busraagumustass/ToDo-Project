import { Component, type ErrorInfo, type ReactNode } from 'react'

// Beklenmeyen bir hatada boş sayfa yerine açıklama gösterir.
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Beklenmeyen hata', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="crash-screen" role="alert">
        <h1>Bir şeyler ters gitti</h1>
        <p>Görevlerin tarayıcında duruyor. Sayfayı yenilemeyi dene.</p>
        <button className="primary-button" type="button" onClick={() => window.location.reload()}>Sayfayı yenile</button>
      </main>
    )
  }
}

export default ErrorBoundary
