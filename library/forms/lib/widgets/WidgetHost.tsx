// SPDX-License-Identifier: Apache-2.0

import type {FieldDefinition} from '@faims3/data-model';
import {Alert} from '@mui/material';
import {useEffect, useRef, useState, type RefObject} from 'react';
import {logWarn} from '../logging';
import {parseWidgetParameters} from './params';
import type {WidgetDefinition} from './types';
import {WidgetErrorBoundary} from './WidgetErrorBoundary';
import {WidgetFrame} from './WidgetFrame';

interface WidgetHostProps {
  fieldId: string;
  fieldSpec: FieldDefinition;
  widget: WidgetDefinition<any>;
}

/**
 * Track whether the widget is on screen and the document is visible.
 * Defaults to true when `IntersectionObserver` is missing (jsdom).
 */
function useWidgetIsVisible(): {
  ref: RefObject<HTMLDivElement>;
  isVisible: boolean;
} {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    let intersecting = true;
    const update = () => {
      const documentVisible =
        typeof document === 'undefined' ||
        document.visibilityState === 'visible';
      setIsVisible(intersecting && documentVisible);
    };

    const observer = new IntersectionObserver(entries => {
      intersecting = entries.some(entry => entry.isIntersecting);
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    update();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return {ref, isVisible};
}

/**
 * Parse widget parameters, wrap the component in the shared frame and an
 * error boundary. Never throws: a bad config shows an inline message.
 */
export const WidgetHost = ({fieldId, fieldSpec, widget}: WidgetHostProps) => {
  const params = fieldSpec['component-parameters'] as Record<string, unknown>;
  const parsed = parseWidgetParameters(widget, params);
  const {ref, isVisible} = useWidgetIsVisible();
  const widgetKey = `${widget.namespace}::${widget.name}`;
  const label =
    typeof params.label === 'string' ? params.label : widget.displayName;
  const helperText =
    typeof params.helperText === 'string' ? params.helperText : undefined;

  if (!parsed.ok) {
    logWarn(
      `Widget ${widgetKey} (${fieldId}) is not configured correctly: ${parsed.error}`
    );
    return (
      <Alert severity="warning">This widget is not configured correctly</Alert>
    );
  }

  const Component = widget.component;

  return (
    <div ref={ref}>
      <WidgetFrame frame={parsed.frame} label={label} helperText={helperText}>
        <WidgetErrorBoundary widgetKey={widgetKey}>
          <Component
            config={parsed.config}
            frame={parsed.frame}
            label={label}
            isVisible={isVisible}
          />
        </WidgetErrorBoundary>
      </WidgetFrame>
    </div>
  );
};
