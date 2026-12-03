import React from 'react';

import { Screen } from '../Screen/Screen';
import { StateView } from '../StateView/StateView';

type Props = { children: React.ReactNode };
type State = { hasError: boolean };

/** Catches unexpected render/lifecycle errors so the user sees a recovery screen instead of a crash. */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Unhandled app error:', error);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Screen edges={['top', 'bottom']}>
          <StateView
            type="empty"
            icon="alert-octagon"
            title="Something unexpected happened"
            message="Atlasly ran into a display error. Tap below to reload the app."
            actionLabel="Reload app"
            onAction={this.handleReset}
          />
        </Screen>
      );
    }

    return this.props.children;
  }
}
