// SPDX-License-Identifier: Apache-2.0
import type {UiSpecModel} from '../src/uiSpecification/types';
import {
  getExportableFieldTypes,
  getNotebookFieldTypes,
} from '../src/uiSpecification/utils';
import {WIDGET_TYPE_RETURNED} from '../src/uiSpecification/widgets';

const textField = {
  exportName: 'Site-Name',
  'component-namespace': 'faims-custom',
  'component-name': 'TextField',
  'type-returned': 'faims-core::String',
  'component-parameters': {name: 'site-name', label: 'Site name'},
};

const widgetField = {
  exportName: 'Intro',
  'component-namespace': 'faims-widget',
  'component-name': 'DisplayText',
  'type-returned': WIDGET_TYPE_RETURNED,
  'component-parameters': {
    name: 'intro',
    label: 'Intro',
    config: {content: 'Hello'},
  },
};

const uiSpecification = {
  fields: {
    'site-name': textField,
    intro: widgetField,
  },
  views: {'section-1': {fields: ['site-name', 'intro'], label: 'Section 1'}},
  viewsets: {survey: {views: ['section-1'], label: 'Survey'}},
  visible_types: ['survey'],
} as UiSpecModel;

describe('getExportableFieldTypes', () => {
  it('keeps widgets in getNotebookFieldTypes for the record view', () => {
    const fields = getNotebookFieldTypes({
      uiSpecification,
      viewID: 'survey',
    });
    expect(fields.map(field => field.name)).toEqual(['site-name', 'intro']);
    expect(fields[1].isWidget).toBe(true);
  });

  it('drops widgets from export unless annotation or uncertainty is enabled', () => {
    expect(
      getExportableFieldTypes({uiSpecification, viewID: 'survey'}).map(
        field => field.name
      )
    ).toEqual(['site-name']);

    const withNotes = {
      ...uiSpecification,
      fields: {
        ...uiSpecification.fields,
        intro: {
          ...widgetField,
          meta: {
            annotation: {include: true, label: 'note'},
            uncertainty: {include: false, label: 'uncertainty'},
          },
        },
      },
    } as UiSpecModel;

    expect(
      getExportableFieldTypes({
        uiSpecification: withNotes,
        viewID: 'survey',
      }).map(field => field.name)
    ).toEqual(['site-name', 'intro']);
  });
});
