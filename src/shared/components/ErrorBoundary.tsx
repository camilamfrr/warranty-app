import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error?.message || 'Ocurrió un error inesperado al cargar esta sección.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary:', error, info)
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' })
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          className="max-w-2xl mx-auto my-12 rounded-2xl border border-[#A61B12]/25 bg-white p-6 sm:p-8 text-center shadow-sm"
        >
          <h2 className="font-display text-xl font-bold text-[#071F4A]">
            No pudimos mostrar esta pantalla
          </h2>
          <p className="mt-2 text-sm text-[#47607F]">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[#1450D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3FB0] transition"
          >
            Reintentar
          </button>
        </section>
      )
    }

    return this.props.children
  }
}
