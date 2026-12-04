import { Component } from 'react';

export default class DemoErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-6xl p-6">
        <h1 className="font-display text-2xl">The demo stopped unexpectedly</h1>
        <p role="alert" className="mt-3">Reload to try again. Reloading does not erase locally saved data.</p>
        <button type="button" className="focus-ring mt-3 underline" onClick={() => window.location.reload()}>Reload demo</button>
      </main>
    );
  }
}
