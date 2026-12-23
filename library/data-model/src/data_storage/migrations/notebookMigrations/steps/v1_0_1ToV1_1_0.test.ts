// SPDX-License-Identifier: Apache-2.0

import {CURRENT_NOTEBOOK_UI_SCHEMA_VERSION} from '../registry';
import {
  findNotebookSchemaMigration,
  runNotebookSchemaMigrationForTest,
  type NotebookSchemaMigrationTestCase,
} from '../testHarness';
import {migrateNotebook} from '../runner';
import {NOTEBOOK_SCHEMA_LEGACY} from '../types';
import {V1_0_1_TO_V1_1_0_TARGET} from './v1_0_1ToV1_1_0';

function v101Notebook(fields: Record<string, unknown>) {
  const fieldNames = Object.keys(fields);
  return {
    uiSpec: {
      fields,
      views: {'section-1': {fields: fieldNames, label: 'Section 1'}},
      viewsets: {'form-1': {views: ['section-1'], label: 'Form 1'}},
      visible_types: ['form-1'],
      settings: {showQrCodeButton: false},
      schemaVersion: '1.0.1',
    },
    metadata: {
      information: {
        notebookVersion: '1.0',
        purposeMarkdown: '',
        projectLeadLabel: '',
        leadInstitution: '',
      },
    },
  };
}

const richText = (overrides: Record<string, unknown> = {}) => ({
  exportName: 'Intro',
  'component-namespace': 'faims-custom',
  'component-name': 'RichText',
  'type-returned': 'faims-core::String',
  'component-parameters': {
    name: 'Intro',
    label: 'Intro',
    content: 'Hello **world**',
    required: false,
  },
  humanReadableName: 'RichText',
  ...overrides,
});

const cases: NotebookSchemaMigrationTestCase[] = [
  {
    name: 'converts empty RichText content',
    from: '1.0.1',
    to: V1_0_1_TO_V1_1_0_TARGET,
    input: v101Notebook({
      Intro: richText({
        'component-parameters': {
          name: 'Intro',
          label: 'Intro',
          content: '',
        },
      }),
    }),
    assert: output => {
      const field = output.uiSpec.fields.Intro;
      expect(field['component-name']).toBe('DisplayText');
      expect(field['component-parameters'].config.content).toBe('');
    },
  },
  {
    name: 'keeps HTML, images, conditions, hidden, protection and annotations',
    from: '1.0.1',
    to: V1_0_1_TO_V1_1_0_TARGET,
    input: v101Notebook({
      Intro: richText({
        condition: {field: 'Site', operator: 'equal', value: 'A'},
        hidden: false,
        protection: {locked: false},
        meta: {
          annotation: {include: true, label: 'note'},
          uncertainty: {include: false, label: 'uncertainty'},
        },
        'component-parameters': {
          name: 'Intro',
          label: 'Intro',
          helperText: 'Read this',
          content: 'See <img src="https://example.com/a.png" />',
          hidden: true,
          required: true,
        },
      }),
    }),
    assert: output => {
      const field = output.uiSpec.fields.Intro;
      expect(field['component-namespace']).toBe('faims-widget');
      expect(field['type-returned']).toBe('faims-widget::None');
      expect(field.exportName).toBe('Intro');
      expect(field.condition).toEqual({
        field: 'Site',
        operator: 'equal',
        value: 'A',
      });
      expect(field.meta.annotation.include).toBe(true);
      expect(field.protection).toEqual({locked: false});
      expect(field['component-parameters'].helperText).toBe('Read this');
      expect(field['component-parameters'].hidden).toBe(true);
      expect(field['component-parameters'].required).toBeUndefined();
      expect(field['component-parameters'].content).toBeUndefined();
      expect(field['component-parameters'].config.content).toContain('<img');
      expect(field['component-parameters'].frame).toEqual({
        width: 'full',
        align: 'left',
        height: 'auto',
        variant: 'plain',
        showTitle: false,
        showInRecordView: true,
      });
      expect(field.humanReadableName).toBe('Display text');
    },
  },
];

describe('1.0.1 → 1.1.0 DisplayText migration', () => {
  const step = findNotebookSchemaMigration('1.0.1', V1_0_1_TO_V1_1_0_TARGET);

  it.each(cases)('$name', testCase => {
    const output = runNotebookSchemaMigrationForTest(step, testCase.input);
    testCase.assert(output);
    step.validateFunction(output);
  });

  it('does not mutate the input', () => {
    const input = v101Notebook({Intro: richText()});
    const snapshot = structuredClone(input);
    runNotebookSchemaMigrationForTest(step, input);
    expect(input).toEqual(snapshot);
  });
});

describe('legacy RandomStyle reaches DisplayText', () => {
  it('collapses RandomStyle through RichText to DisplayText', () => {
    const {migrated, applied} = migrateNotebook({
      metadata: {schema_version: '1.0'},
      'ui-specification': {
        fields: {
          Banner: {
            'component-namespace': 'faims-custom',
            'component-name': 'RandomStyle',
            'type-returned': 'faims-core::String',
            'component-parameters': {
              name: 'Banner',
              label: 'Welcome',
              variant_style: 'h2',
            },
          },
        },
        fviews: {
          'section-1': {fields: ['Banner'], label: 'Section 1'},
        },
        viewsets: {'form-1': {views: ['section-1'], label: 'Form 1'}},
        visible_types: ['form-1'],
      },
    });
    expect(applied.map(a => `${a.from}→${a.to}`)).toEqual([
      `${NOTEBOOK_SCHEMA_LEGACY}→1.0.0`,
      '1.0.0→1.0.1',
      '1.0.1→1.1.0',
    ]);
    expect(migrated.uiSpec.schemaVersion).toBe(
      CURRENT_NOTEBOOK_UI_SCHEMA_VERSION
    );
    expect(migrated.uiSpec.fields.Banner['component-name']).toBe('DisplayText');
    const params = migrated.uiSpec.fields.Banner['component-parameters'] as {
      config?: {content?: string};
    };
    expect(params.config?.content).toContain('Welcome');
  });
});
