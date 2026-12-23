// SPDX-License-Identifier: Apache-2.0
import '@testing-library/jest-dom/vitest';
import {WIDGET_TYPE_RETURNED} from '@faims3/data-model';
import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import '../../../fieldRegistry/registry';
import {getFieldInfo} from '../../../fieldRegistry/registryApi';
import {parseWidgetParameters} from '../../params';
import {displayTextWidget} from './index';
import {WidgetHost} from '../../WidgetHost';
import {
  WidgetContextProvider,
  type WidgetContextValue,
} from '../../WidgetContext';

const mapConfig = () => ({
  mapSource: '',
  mapSourceKey: '',
  mapStyle: 'basic' as const,
});

const context: WidgetContextValue = {
  mode: 'preview',
  formId: 'form1',
  uiSpec: {
    fields: {},
    views: {},
    viewsets: {},
    visible_types: [],
  } as never,
  form: {subscribe: () => () => undefined, getValues: () => ({})},
  getMapConfig: mapConfig,
};

function renderDisplayText(content: string) {
  return render(
    <WidgetContextProvider value={context}>
      <WidgetHost
        fieldId="intro"
        fieldSpec={
          {
            'component-namespace': 'faims-widget',
            'component-name': 'DisplayText',
            'type-returned': WIDGET_TYPE_RETURNED,
            exportName: 'intro',
            'component-parameters': {
              name: 'intro',
              label: 'Intro',
              config: {content},
              frame: {showTitle: false},
            },
          } as never
        }
        widget={displayTextWidget}
      />
    </WidgetContextProvider>
  );
}

describe('DisplayText widget', () => {
  it('renders nothing when content is empty', () => {
    const {container} = renderDisplayText('');
    expect(container.textContent).toBe('');
  });

  it('renders markdown and sanitises unsafe HTML', () => {
    renderDisplayText('Hello **World** <script>alert(1)</script>');
    expect(screen.getByText('World')).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
  });

  it('maps legacy RichText parameters and aliases the old field type', () => {
    const parsed = parseWidgetParameters(displayTextWidget, {
      name: 'intro',
      content: 'Legacy body',
    });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.config).toEqual({content: 'Legacy body'});
    }
    const {fieldInfo, fallback} = getFieldInfo({
      namespace: 'faims-custom',
      name: 'RichText',
    });
    expect(fallback).toBe(false);
    expect(fieldInfo.widget?.name).toBe('DisplayText');
  });
});
