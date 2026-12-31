import { Component, ReactNode } from "react";
import { IconSnow } from "./icons";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.error("Quest error:", error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="screen-error">
          <IconSnow />
          <h1>Снежная буря!</h1>
          <p>Что-то замело наш квест. Нажми кнопку — и всё начнётся заново.</p>
          <button className="btn primary lg" onClick={() => location.reload()}>
            Перезагрузить квест
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
