import { Component, type ReactNode } from 'react'

interface Props {
  /** Takes the place of what broke. */
  fallback: ReactNode
  /** What broke gets another chance when this changes, as with the address of the page. */
  resetKey?: string
  children: ReactNode
}

interface State {
  failed: boolean
}

/** Keeps an error in one part of the page from taking down all of it. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidUpdate(before: Props, was: State) {
    if (was.failed && before.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
