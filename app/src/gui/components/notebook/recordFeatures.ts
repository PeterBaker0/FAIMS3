// SPDX-License-Identifier: Apache-2.0
/**
 * App wrapper around the shared record-feature extraction helpers.
 * Builds a DataEngine for the current notebook and forwards field reads.
 */
import {
  DatabaseInterface,
  DataDocument,
  DataEngine,
  MinimalRecordMetadata,
  ProjectID,
  type CompiledNotebookUiSpec,
} from '@faims3/data-model';
import {useRecordFeaturesQuery} from '@faims3/forms';
import {useCallback, useMemo} from 'react';
import {localGetDataDb} from '../../../utils/database';

export {
  extractFeaturesFromRecord,
  getGISFields,
  groupRecordFeaturesByForm,
  recordFeatureCollectionsEqual,
  recordFeatureSyncKey,
  type GetRecordFieldValues,
  type RecordFeatureCollection,
  type RecordFeatureProps,
  type RecordGeoJSONFeature,
} from '@faims3/forms';

/** The parameters of {@link useRecordFeatures}. */
interface UseRecordFeaturesParams {
  projectId: ProjectID;
  uiSpec: CompiledNotebookUiSpec;
  records: MinimalRecordMetadata[] | undefined;
  recordTypes: string[];
}

/**
 * Extract the GIS features of a notebook's records using the app data engine.
 */
export const useRecordFeatures = ({
  projectId,
  uiSpec,
  records,
  recordTypes,
}: UseRecordFeaturesParams) => {
  const dataEngine = useMemo(() => {
    const dataDb = localGetDataDb(projectId);
    return new DataEngine({
      dataDb: dataDb as DatabaseInterface<DataDocument>,
      uiSpec,
    });
  }, [projectId, uiSpec]);

  const getFieldValues = useCallback(
    (params: {revisionId: string; fields: string[]}) =>
      dataEngine.hydrated.getFieldValues(params),
    [dataEngine]
  );

  const result = useRecordFeaturesQuery({
    projectId,
    uiSpec,
    records,
    recordTypes,
    getFieldValues,
  });

  return {
    ...result,
    dataEngine,
  };
};
