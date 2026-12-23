// SPDX-License-Identifier: Apache-2.0
import '@testing-library/jest-dom/vitest';
import {WIDGET_TYPE_RETURNED} from '@faims3/data-model';
import {render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {CompassAvailability} from '../../../hooks/useCompassAvailability';
import type {
  DeviceHeading,
  DeviceHeadingStatus,
} from '../../../hooks/useDeviceHeading';
import {compassWidget} from './index';
import {WidgetHost} from '../../WidgetHost';
import {
  WidgetContextProvider,
  type WidgetContextValue,
} from '../../WidgetContext';

const mockState = vi.hoisted(() => ({
  availability: 'available' as CompassAvailability,
  heading: {
    headingDeg: 142 as number | null,
    source: 'compass' as 'compass' | null,
    reference: 'magnetic' as 'true' | 'magnetic' | null,
    status: 'listening' as DeviceHeadingStatus,
    requestWebPermission: vi.fn(),
  } satisfies DeviceHeading,
  headingSubscriptions: 0,
  setCompassCaptureFallback: vi.fn(),
  writeCachedCompassAvailability: vi.fn(),
}));

vi.mock('../../../hooks/useCompassAvailability', async importOriginal => ({
  ...(await importOriginal<
    typeof import('../../../hooks/useCompassAvailability')
  >()),
  useCompassAvailability: () => mockState.availability,
  setCompassCaptureFallback: (...args: unknown[]) =>
    mockState.setCompassCaptureFallback(...args),
  writeCachedCompassAvailability: (...args: unknown[]) =>
    mockState.writeCachedCompassAvailability(...args),
}));

vi.mock('../../../hooks/useDeviceHeading', () => ({
  useDeviceHeading: () => {
    mockState.headingSubscriptions += 1;
    return mockState.heading;
  },
}));

const context: WidgetContextValue = {
  mode: 'preview',
  formId: 'form1',
  uiSpec: {fields: {}, views: {}, viewsets: {}, visible_types: []} as never,
  form: {subscribe: () => () => undefined, getValues: () => ({})},
  getMapConfig: () => ({
    mapSource: '',
    mapSourceKey: '',
    mapStyle: 'basic',
  }),
};

function renderCompass(isVisible = true) {
  const Widget = compassWidget.component;
  return render(
    <WidgetContextProvider value={context}>
      <Widget
        config={compassWidget.configSchema.parse(compassWidget.defaultConfig)}
        frame={{
          width: 'full',
          align: 'left',
          height: 'auto',
          variant: 'plain',
          showTitle: true,
          showInRecordView: false,
        }}
        isVisible={isVisible}
      />
    </WidgetContextProvider>
  );
}

afterEach(() => {
  mockState.availability = 'available';
  mockState.heading = {
    headingDeg: 142,
    source: 'compass',
    reference: 'magnetic',
    status: 'listening',
    requestWebPermission: vi.fn(),
  };
  mockState.headingSubscriptions = 0;
  mockState.setCompassCaptureFallback.mockReset();
  mockState.writeCachedCompassAvailability.mockReset();
});

describe('Compass widget', () => {
  it('shows the live heading and does not write shared TakeBearing state', () => {
    renderCompass();
    expect(screen.getByTestId('live-bearing-readout')).toHaveTextContent(
      '142° SE'
    );
    expect(screen.getByText('Magnetic North')).toBeInTheDocument();
    expect(mockState.setCompassCaptureFallback).not.toHaveBeenCalled();
    expect(mockState.writeCachedCompassAvailability).not.toHaveBeenCalled();
  });

  it('does not subscribe to the compass while hidden', () => {
    renderCompass(false);
    expect(mockState.headingSubscriptions).toBe(0);
    expect(screen.getByText('Compass paused')).toBeInTheDocument();
  });

  it('shows a no-hardware message', () => {
    mockState.availability = 'unavailable';
    renderCompass();
    expect(
      screen.getByText('This device has no compass hardware.')
    ).toBeInTheDocument();
  });

  it('keeps an uncorrected true-north request labelled magnetic', () => {
    localStorage.removeItem('last_map_center');
    const Widget = compassWidget.component;
    render(
      <Widget
        config={{
          dialSize: 'medium',
          showReadout: true,
          precision: 0,
          northReference: 'true',
        }}
        frame={{
          width: 'full',
          align: 'left',
          height: 'auto',
          variant: 'plain',
          showTitle: true,
          showInRecordView: false,
        }}
        isVisible
      />
    );
    expect(screen.getByText('Magnetic North')).toBeInTheDocument();
    expect(screen.queryByText('True North')).not.toBeInTheDocument();
  });

  it('renders through WidgetHost', () => {
    render(
      <WidgetContextProvider value={context}>
        <WidgetHost
          fieldId="compass"
          fieldSpec={
            {
              'component-namespace': 'faims-widget',
              'component-name': 'Compass',
              'type-returned': WIDGET_TYPE_RETURNED,
              exportName: 'compass',
              'component-parameters': {
                name: 'compass',
                config: compassWidget.defaultConfig,
                frame: {showTitle: false, showInRecordView: false},
              },
            } as never
          }
          widget={compassWidget}
        />
      </WidgetContextProvider>
    );
    expect(screen.getByTestId('live-bearing-readout')).toBeInTheDocument();
  });
});
