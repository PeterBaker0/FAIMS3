// SPDX-License-Identifier: Apache-2.0
import '@testing-library/jest-dom/vitest';
import {WIDGET_TYPE_RETURNED} from '@faims3/data-model';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {act, render, screen, waitFor} from '@testing-library/react';
import {useContext, type ReactNode} from 'react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  ContextualMapLayersContext,
  type ContextualMapLayer,
} from '../../../components/maps/contextualMapLayers';
import type {MapComponentProps} from '../../../components/maps/MapComponent';
import type {RecordFeatureCollection} from '../../../components/maps/recordFeatures';
import {WidgetHost} from '../../WidgetHost';
import {
  WidgetContextProvider,
  type WidgetContextValue,
} from '../../WidgetContext';
import {
  overviewMapWidget,
  recordCollectionExtent,
  type OverviewMapConfig,
} from './index';

const mockState = vi.hoisted(() => ({
  mapProps: undefined as MapComponentProps | undefined,
  plotted: undefined as RecordFeatureCollection | undefined,
  contextLayerIds: [] as string[],
}));

vi.mock('../../../components/maps/MapComponent', () => ({
  MapComponent: (props: MapComponentProps) => {
    mockState.mapProps = props;
    const layers = useContext(ContextualMapLayersContext);
    mockState.contextLayerIds = layers.layers.map(layer => layer.id);
    return <div data-testid="overview-map-canvas" />;
  },
}));

vi.mock('../../../components/maps/useRecordFormMapLayers', () => ({
  useRecordFormMapLayers: ({
    plottedCollection,
  }: {
    plottedCollection: RecordFeatureCollection | undefined;
  }) => {
    mockState.plotted = plottedCollection;
    return {layersByFormRef: {current: new Map()}};
  },
}));

const POINT = {
  type: 'Feature' as const,
  geometry: {type: 'Point' as const, coordinates: [151.2, -33.8]},
  properties: {},
};

const notebookLayer: ContextualMapLayer = {
  id: 'notebook-layer',
  name: 'Survey grid',
  kind: 'raster-tiles',
  url: 'https://example.test/layer.pmtiles',
  visible: true,
  opacity: 1,
  zIndex: 2,
  stroke: '#000',
  fill: '#000',
  lineWidth: 1,
  pointSize: 4,
  extent4326: [150, -34, 152, -33],
};

const uiSpec = {
  fields: {
    loc: {
      'component-namespace': 'faims-custom',
      'component-name': 'TakePoint',
      'type-returned': 'faims-pos::Location',
      'component-parameters': {name: 'loc'},
    },
  },
  views: {section: {label: 'Section', fields: ['loc']}},
  viewsets: {
    form1: {label: 'Site', views: ['section']},
    form2: {label: 'Find', views: ['section']},
  },
  visible_types: ['form1', 'form2'],
} as never;

function makeContext(
  overrides: Partial<WidgetContextValue> = {}
): WidgetContextValue {
  return {
    mode: 'edit',
    formId: 'form1',
    recordId: 'rec-current',
    uiSpec,
    form: {
      subscribe: () => () => undefined,
      getValues: () => ({loc: {data: POINT}}),
    },
    getMapConfig: () => ({
      mapSource: '',
      mapSourceKey: '',
      mapStyle: 'basic',
    }),
    ...overrides,
  };
}

function renderOverview(
  config: Partial<OverviewMapConfig> = {},
  context: WidgetContextValue = makeContext(),
  isVisible = true,
  wrap?: (node: ReactNode) => ReactNode
) {
  const parsed = overviewMapWidget.configSchema.parse({
    ...overviewMapWidget.defaultConfig,
    ...config,
  });
  const Widget = overviewMapWidget.component;
  const client = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  });
  const tree = (
    <QueryClientProvider client={client}>
      <WidgetContextProvider value={context}>
        <Widget
          config={parsed}
          frame={{
            width: 'full',
            align: 'left',
            height: 'medium',
            variant: 'plain',
            showTitle: true,
            showInRecordView: true,
          }}
          isVisible={isVisible}
        />
      </WidgetContextProvider>
    </QueryClientProvider>
  );
  return render(wrap ? wrap(tree) : tree);
}

afterEach(() => {
  mockState.mapProps = undefined;
  mockState.plotted = undefined;
  mockState.contextLayerIds = [];
});

describe('OverviewMap widget', () => {
  it('plots this record from live GIS field values', () => {
    renderOverview();
    expect(screen.getByTestId('overview-map-canvas')).toBeInTheDocument();
    expect(mockState.plotted?.features).toHaveLength(1);
    expect(mockState.plotted?.features[0].properties.record_id).toBe(
      'rec-current'
    );
    expect(mockState.mapProps?.enableDeviceLocation).toBe(true);
    expect(mockState.mapProps?.lockNavigation).toBe(true);
    expect(mockState.mapProps?.showControls).toBe(false);
    expect(mockState.mapProps?.enableFullscreen).toBe(true);
    expect(mockState.mapProps?.baseMap).toBe('streets');
  });

  it('skips malformed GIS values', () => {
    renderOverview(
      {},
      makeContext({
        form: {
          subscribe: () => () => undefined,
          getValues: () => ({loc: {data: {not: 'geojson'}}}),
        },
      })
    );
    expect(mockState.plotted?.features).toHaveLength(0);
  });

  it('unlocks navigation only in fullscreen when interaction is fullscreen-only', () => {
    renderOverview();
    expect(mockState.mapProps?.lockNavigation).toBe(true);
    act(() => {
      mockState.mapProps?.onFullscreenChange?.(true);
    });
    expect(mockState.mapProps?.lockNavigation).toBe(false);
    expect(mockState.mapProps?.showControls).toBe(true);
  });

  it('treats fullscreen-only as frozen when fullscreen is not allowed', () => {
    renderOverview({allowFullscreen: false, interaction: 'fullscreen-only'});
    expect(mockState.mapProps?.enableFullscreen).toBe(false);
    expect(mockState.mapProps?.lockNavigation).toBe(true);
    act(() => {
      mockState.mapProps?.onFullscreenChange?.(true);
    });
    expect(mockState.mapProps?.lockNavigation).toBe(true);
  });

  it('hides notebook layers when configured', () => {
    renderOverview({showNotebookLayers: false}, makeContext(), true, node => (
      <ContextualMapLayersContext.Provider
        value={{
          layers: [notebookLayer],
          updateLayer: () => undefined,
          moveLayer: () => undefined,
          resetLayers: () => undefined,
        }}
      >
        {node}
      </ContextualMapLayersContext.Provider>
    ));
    expect(mockState.contextLayerIds).toEqual([]);
  });

  it('pauses device location while the widget is off screen', () => {
    renderOverview({}, makeContext(), false);
    expect(mockState.mapProps?.enableDeviceLocation).toBe(false);
  });

  it('loads other records, excluding the current one, when configured', async () => {
    const listRecords = vi.fn().mockResolvedValue([
      {
        recordId: 'rec-current',
        revisionId: 'rev-1',
        type: 'form1',
        updated: new Date(0),
        conflicts: false,
      },
      {
        recordId: 'rec-other',
        revisionId: 'rev-2',
        type: 'form1',
        updated: new Date(0),
        conflicts: false,
      },
    ]);
    const getFieldValues = vi.fn().mockResolvedValue({loc: POINT});
    renderOverview(
      {otherRecords: 'all-forms'},
      makeContext({
        records: {
          projectId: 'project-1',
          listRecords,
          getFieldValues,
        },
      })
    );

    await waitFor(() => {
      expect(listRecords).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(
        mockState.plotted?.features.some(
          feature => feature.properties.record_id === 'rec-other'
        )
      ).toBe(true);
    });
    expect(
      mockState.plotted?.features.filter(
        feature => feature.properties.record_id === 'rec-current'
      )
    ).toHaveLength(1);
  });

  it('still renders the base map in preview without a record reader', () => {
    renderOverview({}, makeContext({mode: 'preview', records: undefined}));
    expect(screen.getByTestId('overview-map-canvas')).toBeInTheDocument();
    expect(mockState.plotted?.features).toHaveLength(1);
  });

  it('renders through WidgetHost', () => {
    const client = new QueryClient({
      defaultOptions: {queries: {retry: false}},
    });
    render(
      <QueryClientProvider client={client}>
        <WidgetContextProvider value={makeContext()}>
          <WidgetHost
            fieldId="overview"
            fieldSpec={
              {
                'component-namespace': 'faims-widget',
                'component-name': 'OverviewMap',
                'type-returned': WIDGET_TYPE_RETURNED,
                exportName: 'overview',
                'component-parameters': {
                  name: 'overview',
                  config: overviewMapWidget.defaultConfig,
                  frame: {height: 'medium', showTitle: false},
                },
              } as never
            }
            widget={overviewMapWidget}
          />
        </WidgetContextProvider>
      </QueryClientProvider>
    );
    expect(screen.getByTestId('overview-map-canvas')).toBeInTheDocument();
  });

  it('computes a bounding box for plotted points', () => {
    expect(
      recordCollectionExtent({
        type: 'FeatureCollection',
        features: [
          {
            ...POINT,
            properties: {
              name: 'a',
              record_id: 'a',
              revision_id: '',
              form_id: 'form1',
            },
          },
          {
            type: 'Feature',
            geometry: {type: 'Point', coordinates: [152, -32]},
            properties: {
              name: 'b',
              record_id: 'b',
              revision_id: '',
              form_id: 'form1',
            },
          },
        ],
      })
    ).toEqual([151.2, -33.8, 152, -32]);
  });
});
