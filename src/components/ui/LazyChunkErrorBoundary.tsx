import React from "react";

interface Props {
  children: React.ReactNode;
  /** Rendered when a chunk fails even after retry. Defaults to a minimal reload button. */
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  retried: boolean;
}

/**
 * Catches "Failed to fetch dynamically imported module" errors that happen on
 * flaky mobile connections when a lazy chunk can't be downloaded.
 *
 * Strategy:
 *  1. First failure → auto-reload the page once (the chunk will re-download).
 *  2. If it fails again after reload → render the fallback UI instead of crashing.
 */
class LazyChunkErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    // Check sessionStorage so we don't loop-reload forever
    const alreadyRetried = sessionStorage.getItem("chunk_retry") === "1";
    this.state = { hasError: false, retried: alreadyRetried };
  }

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    const isChunkError =
      error?.message?.toLowerCase().includes("failed to fetch") ||
      error?.message?.toLowerCase().includes("dynamically imported module") ||
      error?.name === "ChunkLoadError";

    if (isChunkError && !this.state.retried) {
      // Mark that we've already tried once, then hard-reload to re-fetch the chunk
      sessionStorage.setItem("chunk_retry", "1");
      window.location.reload();
    }
  }

  componentDidMount() {
    // Clear the retry flag once everything has loaded successfully
    if (!this.state.hasError) {
      sessionStorage.removeItem("chunk_retry");
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-center px-4">
            <p className="text-white/40 text-sm">
              This section failed to load.
            </p>
            <button
              onClick={() => {
                sessionStorage.removeItem("chunk_retry");
                window.location.reload();
              }}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-primary/40 text-primary hover:bg-primary/10 transition-colors"
            >
              Retry
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

export default LazyChunkErrorBoundary;
