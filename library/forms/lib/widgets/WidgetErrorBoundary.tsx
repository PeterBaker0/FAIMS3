// SPDX-License-Identifier: Apache-2.0

import {Alert} from '@mui/material';
import {Component, type ErrorInfo, type ReactNode} from 'react';
import {logWarn} from '../logging';

interface WidgetErrorBoundaryProps {
  /** Widget identity for the log line. */
  widgetKey: string;
  children: ReactNode;
}

interface WidgetErrorBoundaryState {
  hasError: boolean;
}

/**
 * Contains a throwing widget so one bad widget cannot break the rest of the
 * form.
 */
export class WidgetErrorBoundary extends Component<
  WidgetErrorBoundaryProps,
  WidgetErrorBoundaryState
> {
  state: WidgetErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): WidgetErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logWarn(
      `Widget ${this.props.widgetKey} threw while rendering`,
      error,
      info.componentStack
    );
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Alert severity="warning">This widget could not be displayed.</Alert>
      );
    }
    return this.props.children;
  }
}
