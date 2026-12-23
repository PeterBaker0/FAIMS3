// SPDX-License-Identifier: Apache-2.0
import {
  DISPLAY_TEXT_WIDGET,
  isWidgetField,
  WIDGET_TYPE_RETURNED,
} from '../src/uiSpecification/widgets';

describe('widget field markers', () => {
  it('identifies widgets by the shared type-returned value', () => {
    expect(isWidgetField({'type-returned': WIDGET_TYPE_RETURNED})).toBe(true);
    expect(isWidgetField({'type-returned': 'faims-core::String'})).toBe(false);
    expect(isWidgetField(undefined)).toBe(false);
  });

  it('exports the DisplayText identity used by the migration', () => {
    expect(DISPLAY_TEXT_WIDGET).toEqual({
      namespace: 'faims-widget',
      name: 'DisplayText',
    });
  });
});
