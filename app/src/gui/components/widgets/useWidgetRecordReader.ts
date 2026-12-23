// SPDX-License-Identifier: Apache-2.0

import {
  DatabaseInterface,
  DataDocument,
  DataEngine,
  MinimalRecordMetadata,
  type CompiledNotebookUiSpec,
} from '@faims3/data-model';
import type {WidgetRecordReader} from '@faims3/forms';
import {useMemo} from 'react';
import {selectActiveUser} from '../../../context/slices/authSlice';
import {useAppSelector} from '../../../context/store';
import {shouldDisplayRecordMinimalMetadata} from '../../../users';
import {filterOutDrafts} from '../../../utils/customHooks';
import {tryLocalGetDataDb} from '../../../utils/database';

/**
 * Permission-filtered record reader for form widgets.
 *
 * Applies the same rules as {@link useRecordList}: exclude deleted records and
 * drafts, and hide records the current user is not allowed to see.
 */
export function useWidgetRecordReader({
  projectId,
  uiSpec,
}: {
  projectId: string | undefined;
  uiSpec: CompiledNotebookUiSpec | undefined;
}): WidgetRecordReader | undefined {
  const activeUser = useAppSelector(selectActiveUser);
  const token = activeUser?.parsedToken;

  return useMemo(() => {
    if (!projectId || !uiSpec || !token) {
      return undefined;
    }
    const dataDb = tryLocalGetDataDb(projectId);
    if (!dataDb) {
      return undefined;
    }
    const engine = new DataEngine({
      dataDb: dataDb as DatabaseInterface<DataDocument>,
      uiSpec,
    });

    return {
      projectId,
      async listRecords({formIds}) {
        const rows = await engine.query.listMinimalRecordMetadata({
          projectId,
          filterDeleted: true,
          filterFunction: (rec: MinimalRecordMetadata) =>
            shouldDisplayRecordMinimalMetadata({
              contents: token,
              projectId,
              recordMetadata: rec,
            }),
        });
        return filterOutDrafts(rows.records).filter(record =>
          formIds.includes(record.type)
        );
      },
      async getFieldValues({revisionId, fields}) {
        return engine.hydrated.getFieldValues({revisionId, fields});
      },
    };
  }, [projectId, token, uiSpec]);
}
