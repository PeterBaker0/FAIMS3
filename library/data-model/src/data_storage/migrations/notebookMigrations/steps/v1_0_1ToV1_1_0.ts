// SPDX-License-Identifier: Apache-2.0

/**
 * @file `1.0.1 → 1.1.0` — replace RichText fields with the DisplayText widget.
 *
 * The envelope is unchanged, so validation reuses the 1.0.1 Zod block, then
 * checks the version stamp and asserts no RichText fields remain.
 */

import {
  DISPLAY_TEXT_WIDGET,
  WIDGET_TYPE_RETURNED,
} from '../../../../uiSpecification/widgets';
import {
  NotebookDefinitionV1_0_1Schema,
  type NotebookDefinitionV1_0_1,
} from '../../../../uiSpecification/types';
import {NotebookSchemaMigrationError} from '../types';

/** Output version of this step. */
export const V1_0_1_TO_V1_1_0_TARGET = '1.1.0' as const;

const DISPLAY_TEXT_FRAME = {
  width: 'full',
  align: 'left',
  height: 'auto',
  variant: 'plain',
  showTitle: false,
  showInRecordView: true,
} as const;

/**
 * Clone the 1.0.1 notebook and convert every RichText field to DisplayText.
 */
export function migrateV1_0_1ToV1_1_0(
  input: unknown
): NotebookDefinitionV1_0_1 {
  const inputDoc = input as NotebookDefinitionV1_0_1;
  if (!inputDoc || typeof inputDoc !== 'object' || Array.isArray(inputDoc)) {
    throw new NotebookSchemaMigrationError('1.0.1 notebook must be an object', {
      from: '1.0.1',
      to: V1_0_1_TO_V1_1_0_TARGET,
    });
  }

  const cloned = structuredClone(inputDoc);

  if (!cloned.uiSpec || typeof cloned.uiSpec !== 'object') {
    throw new NotebookSchemaMigrationError(
      '1.0.1 notebook is missing a uiSpec object',
      {from: '1.0.1', to: V1_0_1_TO_V1_1_0_TARGET}
    );
  }

  convertRichTextFields(cloned.uiSpec.fields);
  cloned.uiSpec.schemaVersion = V1_0_1_TO_V1_1_0_TARGET;
  return cloned;
}

/** Convert `faims-custom::RichText` fields in place on a cloned field map. */
function convertRichTextFields(
  fields: NotebookDefinitionV1_0_1['uiSpec']['fields']
): void {
  for (const raw of Object.values(fields)) {
    if (!raw || typeof raw !== 'object') continue;
    const field = raw as Record<string, unknown>;
    if (
      field['component-namespace'] !== 'faims-custom' ||
      field['component-name'] !== 'RichText'
    ) {
      continue;
    }

    const params =
      field['component-parameters'] &&
      typeof field['component-parameters'] === 'object'
        ? ({
            ...(field['component-parameters'] as Record<string, unknown>),
          } as Record<string, unknown>)
        : {};

    const content = typeof params.content === 'string' ? params.content : '';
    delete params.content;
    delete params.required;
    params.config = {content};
    params.frame = {...DISPLAY_TEXT_FRAME};

    field['component-namespace'] = DISPLAY_TEXT_WIDGET.namespace;
    field['component-name'] = DISPLAY_TEXT_WIDGET.name;
    field['type-returned'] = WIDGET_TYPE_RETURNED;
    field['component-parameters'] = params;

    if (typeof field.humanReadableName === 'string') {
      field.humanReadableName = 'Display text';
    }
  }
}

/**
 * Validate 1.1.0 output: 1.0.1 envelope, version stamp, and no RichText left.
 */
export function validateV1_1_0(output: unknown): void {
  const parsed = NotebookDefinitionV1_0_1Schema.parse(output);
  if (parsed.uiSpec.schemaVersion !== V1_0_1_TO_V1_1_0_TARGET) {
    throw new Error(
      `expected schemaVersion ${V1_0_1_TO_V1_1_0_TARGET}, got ${parsed.uiSpec.schemaVersion}`
    );
  }
  for (const [id, field] of Object.entries(parsed.uiSpec.fields)) {
    if (
      field['component-namespace'] === 'faims-custom' &&
      field['component-name'] === 'RichText'
    ) {
      throw new Error(`RichText field remains after migration: ${id}`);
    }
  }
}
