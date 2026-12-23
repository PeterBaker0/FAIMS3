// SPDX-License-Identifier: Apache-2.0

import {getOverviewMapTypes} from '@faims3/data-model';
import {Box} from '@mui/material';
import {useQuery} from '@tanstack/react-query';
import type {Extent} from 'ol/extent';
import type Map from 'ol/Map';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {z} from 'zod';
import {MapComponent} from '../../../components/maps/MapComponent';
import {
  ContextualMapLayersContext,
  emptyContextualMapLayers,
} from '../../../components/maps/contextualMapLayers';
import {
  getGISFields,
  recordFeatureSyncKey,
  useRecordFeaturesQuery,
  type RecordFeatureCollection,
} from '../../../components/maps/recordFeatures';
import {useRecordFormMapLayers} from '../../../components/maps/useRecordFormMapLayers';
import {
  buildRecordFormLayers,
  type RecordFormLayer,
} from '../../../components/maps/recordFormLayers';
import {GeoJSONFeatureOrCollectionSchema} from '../../../components/maps/types';
import {useWidgetContext, useWidgetSelector} from '../../WidgetContext';
import {defineWidget, type WidgetRenderProps} from '../../types';

export const OverviewMapConfigSchema = z.object({
  baseMap: z
    .enum(['device-preference', 'streets', 'satellite'])
    .default('streets'),
  showNotebookLayers: z.boolean().default(true),
  showThisRecord: z.boolean().default(true),
  otherRecords: z.enum(['none', 'all-forms', 'selected-forms']).default('none'),
  otherRecordFormIds: z.array(z.string()).default([]),
  showDeviceLocation: z.boolean().default(true),
  interaction: z
    .enum(['frozen', 'fullscreen-only', 'interactive'])
    .default('fullscreen-only'),
  allowFullscreen: z.boolean().default(true),
  showLayersControl: z.boolean().default(false),
  initialView: z
    .enum(['fit-content', 'device-location'])
    .default('fit-content'),
  zoom: z.number().int().min(1).max(20).default(15),
});

export type OverviewMapConfig = z.output<typeof OverviewMapConfigSchema>;

/** Walk nested GeoJSON coordinates and visit every lon/lat pair. */
function visitCoordinates(
  coords: unknown,
  visit: (lon: number, lat: number) => void
) {
  if (!Array.isArray(coords) || coords.length === 0) {
    return;
  }
  if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
    visit(coords[0], coords[1]);
    return;
  }
  for (const child of coords) {
    visitCoordinates(child, visit);
  }
}

/** EPSG:4326 bounding box of a plotted record collection, if any. */
export function recordCollectionExtent(
  collection: RecordFeatureCollection
): Extent | undefined {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const feature of collection.features) {
    visitCoordinates(feature.geometry?.coordinates, (lon, lat) => {
      minX = Math.min(minX, lon);
      minY = Math.min(minY, lat);
      maxX = Math.max(maxX, lon);
      maxY = Math.max(maxY, lat);
    });
  }
  if (![minX, minY, maxX, maxY].every(Number.isFinite)) {
    return undefined;
  }
  return [minX, minY, maxX, maxY];
}

function thisRecordCollection(
  formId: string,
  recordId: string | undefined,
  values: Record<string, unknown>,
  gisFields: string[]
): RecordFeatureCollection {
  const features = gisFields.flatMap(fieldId => {
    const raw = values[fieldId];
    const parsed = GeoJSONFeatureOrCollectionSchema.safeParse(raw);
    if (!parsed.success) {
      return [];
    }
    const list =
      parsed.data.type === 'FeatureCollection'
        ? parsed.data.features
        : [parsed.data];
    return list.map(feature => ({
      ...feature,
      properties: {
        name: recordId ?? formId,
        record_id: recordId ?? formId,
        revision_id: '',
        form_id: formId,
      },
    }));
  });
  return {type: 'FeatureCollection', features};
}

function OverviewMapWidget({
  config,
  isVisible,
}: WidgetRenderProps<OverviewMapConfig>) {
  const ctx = useWidgetContext();
  const [map, setMap] = useState<Map | undefined>();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [formExtents, setFormExtents] = useState<
    Record<string, [number, number, number, number]>
  >({});
  const [, setFeaturesExtent] = useState<Extent | undefined>();
  const [fitExtent, setFitExtent] = useState<Extent | undefined>();
  const fitStateRef = useRef({fitted: false, thisRecordKey: ''});

  const gisFields = useMemo(() => {
    const formFieldIds = new Set(
      (ctx.uiSpec.viewsets[ctx.formId]?.views ?? []).flatMap(
        viewId => ctx.uiSpec.views[viewId]?.fields ?? []
      )
    );
    return getGISFields(ctx.uiSpec).filter(fieldId =>
      formFieldIds.has(fieldId)
    );
  }, [ctx.formId, ctx.uiSpec]);
  const thisRecordValues = useWidgetSelector(values => {
    const out: Record<string, unknown> = {};
    for (const fieldId of gisFields) {
      out[fieldId] = values[fieldId]?.data;
    }
    return out;
  });

  const thisRecord = useMemo(() => {
    if (!config.showThisRecord) {
      return {type: 'FeatureCollection' as const, features: []};
    }
    return thisRecordCollection(
      ctx.formId,
      ctx.recordId,
      thisRecordValues,
      gisFields
    );
  }, [
    config.showThisRecord,
    ctx.formId,
    ctx.recordId,
    gisFields,
    thisRecordValues,
  ]);

  const selectedFormIdsKey = config.otherRecordFormIds.join(',');
  const otherFormIds = useMemo(() => {
    if (config.otherRecords === 'none') {
      return [];
    }
    if (config.otherRecords === 'all-forms') {
      return getOverviewMapTypes(ctx.uiSpec);
    }
    return config.otherRecordFormIds;
  }, [
    config.otherRecordFormIds,
    config.otherRecords,
    ctx.uiSpec,
    selectedFormIdsKey,
  ]);

  const recordsQuery = useQuery({
    queryKey: [
      'widget-overview-records',
      ctx.records?.projectId,
      otherFormIds.join(','),
      ctx.recordId,
    ],
    enabled: Boolean(ctx.records) && otherFormIds.length > 0 && isVisible,
    refetchInterval: isVisible ? 30_000 : false,
    queryFn: async () => {
      const listed = await ctx.records!.listRecords({formIds: otherFormIds});
      return listed.filter(record => record.recordId !== ctx.recordId);
    },
  });

  const getFieldValues = useCallback(
    (params: {revisionId: string; fields: string[]}) =>
      ctx.records ? ctx.records.getFieldValues(params) : Promise.resolve({}),
    [ctx.records]
  );

  const otherFeatures = useRecordFeaturesQuery({
    projectId: ctx.records?.projectId ?? '',
    uiSpec: ctx.uiSpec,
    records: recordsQuery.data,
    recordTypes: otherFormIds,
    getFieldValues,
  });

  const plotted: RecordFeatureCollection = useMemo(() => {
    const features = [
      ...thisRecord.features,
      ...(otherFeatures.data?.features ?? []),
    ];
    return {type: 'FeatureCollection', features};
  }, [otherFeatures.data, thisRecord.features]);

  const overviewMapTypes = otherFormIds.length ? otherFormIds : [ctx.formId];
  const recordLayers: RecordFormLayer[] = useMemo(() => {
    const formIds = [
      ...new Set(plotted.features.map(feature => feature.properties.form_id)),
    ].sort();
    return buildRecordFormLayers(
      formIds.map(formId => ({
        formId,
        name: ctx.uiSpec.viewsets[formId]?.label ?? formId,
        extent4326: formExtents[formId],
      })),
      {},
      overviewMapTypes
    );
  }, [ctx.uiSpec.viewsets, formExtents, overviewMapTypes, plotted.features]);

  useRecordFormMapLayers({
    map,
    plottedCollection: plotted,
    plottedSyncKey: recordFeatureSyncKey(plotted),
    overviewMapTypes,
    recordLayers,
    selectedFeature: null,
    setFormExtents,
    setFeaturesExtent,
  });

  const thisRecordKey = recordFeatureSyncKey(thisRecord);
  const plottedExtent = useMemo(
    () => recordCollectionExtent(plotted),
    [plotted]
  );

  // Fit on the first features, then again only when this record's geometry
  // changes. Other records syncing in must not jump the view.
  useEffect(() => {
    if (config.initialView !== 'fit-content' || !plottedExtent) {
      return;
    }
    const state = fitStateRef.current;
    if (!state.fitted || state.thisRecordKey !== thisRecordKey) {
      fitStateRef.current = {fitted: true, thisRecordKey};
      setFitExtent(plottedExtent);
    }
  }, [config.initialView, plottedExtent, thisRecordKey]);

  const allowFullscreen = config.allowFullscreen;
  const interaction =
    !allowFullscreen && config.interaction === 'fullscreen-only'
      ? 'frozen'
      : config.interaction;
  const interactive =
    interaction === 'interactive' ||
    (interaction === 'fullscreen-only' && isFullscreen);

  const mapNode = (
    <MapComponent
      parentSetMap={setMap}
      config={ctx.getMapConfig()}
      extent={config.initialView === 'fit-content' ? fitExtent : undefined}
      zoom={config.zoom}
      autoFlyToCurrentLocation={config.initialView === 'device-location'}
      enableDeviceLocation={config.showDeviceLocation && isVisible}
      enableFullscreen={allowFullscreen}
      onFullscreenChange={setIsFullscreen}
      lockNavigation={!interactive}
      showControls={interactive}
      showLayersControl={config.showLayersControl}
      baseMap={
        config.baseMap === 'device-preference' ? undefined : config.baseMap
      }
      recordLayers={recordLayers}
    />
  );

  return (
    <Box sx={{height: '100%', width: '100%', minHeight: 200}}>
      {config.showNotebookLayers ? (
        mapNode
      ) : (
        <ContextualMapLayersContext.Provider value={emptyContextualMapLayers}>
          {mapNode}
        </ContextualMapLayersContext.Provider>
      )}
    </Box>
  );
}

export const overviewMapWidget = defineWidget({
  namespace: 'faims-widget',
  name: 'OverviewMap',
  displayName: 'Overview map',
  description: 'Shows record locations on an embedded map',
  order: 19,
  configSchema: OverviewMapConfigSchema,
  defaultConfig: {
    baseMap: 'streets',
    showNotebookLayers: true,
    showThisRecord: true,
    otherRecords: 'none',
    otherRecordFormIds: [],
    showDeviceLocation: true,
    interaction: 'fullscreen-only',
    allowFullscreen: true,
    showLayersControl: false,
    initialView: 'fit-content',
    zoom: 15,
  },
  settings: [
    {
      kind: 'select',
      key: 'baseMap',
      label: 'Base map',
      options: [
        {value: 'device-preference', label: 'Device preference'},
        {value: 'streets', label: 'Streets'},
        {value: 'satellite', label: 'Satellite'},
      ],
    },
    {
      kind: 'boolean',
      key: 'showNotebookLayers',
      label: 'Show notebook layers',
    },
    {kind: 'boolean', key: 'showThisRecord', label: 'Show this record'},
    {
      kind: 'select',
      key: 'otherRecords',
      label: 'Other records',
      options: [
        {value: 'none', label: 'None'},
        {value: 'all-forms', label: 'All forms'},
        {value: 'selected-forms', label: 'Selected forms'},
      ],
      helperText:
        'Showing other records reads each location and can be slow on large notebooks.',
    },
    {
      kind: 'form-multi-select',
      key: 'otherRecordFormIds',
      label: 'Forms to include',
      visibleWhen: config => config.otherRecords === 'selected-forms',
    },
    {
      kind: 'boolean',
      key: 'showDeviceLocation',
      label: 'Show device location',
    },
    {
      kind: 'select',
      key: 'interaction',
      label: 'Interaction',
      options: [
        {value: 'frozen', label: 'Frozen'},
        {value: 'fullscreen-only', label: 'Fullscreen only'},
        {value: 'interactive', label: 'Interactive'},
      ],
    },
    {kind: 'boolean', key: 'allowFullscreen', label: 'Allow fullscreen'},
    {
      kind: 'boolean',
      key: 'showLayersControl',
      label: 'Show layers control',
    },
    {
      kind: 'select',
      key: 'initialView',
      label: 'Initial view',
      options: [
        {value: 'fit-content', label: 'Fit content'},
        {value: 'device-location', label: 'Device location'},
      ],
    },
    {
      kind: 'number',
      key: 'zoom',
      label: 'Zoom',
      min: 1,
      max: 20,
      step: 1,
    },
  ],
  component: OverviewMapWidget,
  frame: {
    defaults: {
      height: 'medium',
      showInRecordView: true,
    },
    heights: ['small', 'medium', 'large', 'custom'],
  },
});
