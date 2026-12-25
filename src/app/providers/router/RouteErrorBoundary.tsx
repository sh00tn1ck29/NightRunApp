import { Component, type ReactNode } from "react";

export class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    document.title = "Archive unavailable | Touge Spirit";
    document.getElementById("main-content")?.focus();
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="not-found" id="main-content" tabIndex={-1}>
          <h1>The archive could not load.</h1>
          <p>Check your connection and reload the page.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
