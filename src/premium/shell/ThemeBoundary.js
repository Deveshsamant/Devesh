import React from 'react';

/**
 * Containment for theme failures.
 *
 * Premium themes run shaders, WebGL contexts and physics loops — the failure
 * modes are real (a driver refusing a float texture, a lost context, an
 * out-of-memory on a cheap phone). Without a boundary any one of those unmounts
 * the whole React tree and the visitor gets a white page.
 *
 * The recovery path is deliberately generous: offer the theme again, offer a
 * different theme, and offer the way back to the original site — which is
 * guaranteed to work because it shares no code with any of this.
 */
class ThemeBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Surfaced in the console rather than swallowed; there is no error
    // reporting backend on this site to forward it to.
    console.error('[premium] theme crashed:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    // A new theme deserves a clean slate — otherwise switching away from a
    // broken theme leaves the error screen pinned in place.
    if (prevProps.themeId !== this.props.themeId && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    const { children, onExitPremium, onOpenControls } = this.props;

    if (!error) return children;

    return (
      <div className="pv-crash" role="alert">
        <div className="pv-crash__inner">
          <p className="pv-crash__eyebrow">Premium theme</p>
          <h1 className="pv-crash__title">This theme could not start</h1>
          <p className="pv-crash__body">
            Something in the 3D scene failed on this device. The original site is unaffected
            and still available.
          </p>
          <div className="pv-crash__actions">
            <button
              type="button"
              className="pv-crash__btn pv-crash__btn--primary"
              onClick={() => this.setState({ error: null })}
            >
              Try again
            </button>
            <button type="button" className="pv-crash__btn" onClick={onOpenControls}>
              Pick another theme
            </button>
            <button type="button" className="pv-crash__btn" onClick={onExitPremium}>
              Back to Regular Themes
            </button>
          </div>
          {process.env.NODE_ENV !== 'production' && (
            <pre className="pv-crash__detail">{String(error?.stack || error)}</pre>
          )}
        </div>
      </div>
    );
  }
}

export default ThemeBoundary;
