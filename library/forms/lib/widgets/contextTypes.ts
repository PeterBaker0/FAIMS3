// SPDX-License-Identifier: Apache-2.0

import type {
  FormUpdateData,
  MinimalRecordMetadata,
  UiSpecModel,
} from '@faims3/data-model';
import type {MapConfig} from '../components/maps/types';

/**
 * Read-only view of the live form values. Widgets never receive the TanStack
 * form, so they cannot write field data.
 */
export interface WidgetFormSource {
  /** Subscribe to value changes. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Current form values keyed by field id. */
  getValues(): Readonly<FormUpdateData>;
}

/**
 * Read-only access to other records in the notebook. Absent in designer
 * preview, where there is no data engine.
 */
export interface WidgetRecordReader {
  projectId: string;
  listRecords(p: {formIds: string[]}): Promise<MinimalRecordMetadata[]>;
  getFieldValues(p: {
    revisionId: string;
    fields: string[];
  }): Promise<Record<string, unknown>>;
}

/** Narrow context widgets receive. No form writers, engines or triggers. */
export interface WidgetContextValue {
  mode: 'edit' | 'view' | 'preview';
  formId: string;
  recordId?: string;
  uiSpec: UiSpecModel;
  form: WidgetFormSource;
  /** Absent in designer preview. */
  records?: WidgetRecordReader;
  getMapConfig: () => MapConfig;
}
