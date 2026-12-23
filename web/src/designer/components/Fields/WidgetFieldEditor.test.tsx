// SPDX-License-Identifier: Apache-2.0
import {ThemeProvider} from '@mui/material/styles';
import {fireEvent, render, screen} from '@testing-library/react';
import {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {describe, expect, it, vi} from 'vitest';
import {createDesignerStore} from '../../createDesignerStore';
import {getFieldNames, getFieldSpec} from '../../fields';
import {CURRENT_NOTEBOOK_UI_SCHEMA_VERSION} from '../../state/initial';
import {loaded} from '../../store/slices/uiSpec';
import globalTheme from '../../theme/index';
import {WidgetFieldEditor} from './WidgetFieldEditor';

vi.mock('../mdx-editor', () => ({
  MdxEditor: () => null,
}));

const WIDGET_KEY = 'faims-widget::DisplayText';
const FIELD_ID = 'display-text';

const WithProviders = ({
  children,
  store,
}: {
  children: ReactNode;
  store: ReturnType<typeof createDesignerStore>;
}) => (
  <ThemeProvider theme={globalTheme}>
    <Provider store={store}>{children}</Provider>
  </ThemeProvider>
);

const storeWithDisplayText = () => {
  const store = createDesignerStore();
  const field = getFieldSpec(WIDGET_KEY);
  field['component-parameters'].name = FIELD_ID;
  field['component-parameters'].label = 'Safety warning';
  store.dispatch(
    loaded({
      fields: {[FIELD_ID]: field},
      views: {section: {label: 'Section', fields: [FIELD_ID]}},
      viewsets: {form: {label: 'Form', views: ['section'], summary_fields: []}},
      visible_types: ['form'],
      settings: {showQrCodeButton: false},
      schemaVersion: CURRENT_NOTEBOOK_UI_SCHEMA_VERSION,
    })
  );
  return store;
};

describe('widget designer support', () => {
  it('lists widgets in the chooser catalogue', () => {
    expect(getFieldNames()).toContain(WIDGET_KEY);
    const spec = getFieldSpec(WIDGET_KEY);
    expect(spec['component-namespace']).toBe('faims-widget');
    expect(spec['component-name']).toBe('DisplayText');
    expect(spec['type-returned']).toBe('faims-widget::None');
    expect(spec.humanReadableName).toBe('Display text');
  });

  it('writes frame edits to the store', () => {
    const store = storeWithDisplayText();
    render(
      <WithProviders store={store}>
        <WidgetFieldEditor fieldName={FIELD_ID} />
      </WithProviders>
    );

    fireEvent.mouseDown(screen.getByLabelText('Width'));
    fireEvent.click(screen.getByRole('option', {name: 'Half'}));

    const frame = store.getState().notebook.uiSpec.present.fields[FIELD_ID][
      'component-parameters'
    ].frame as {width: string};
    expect(frame.width).toBe('half');
  });
});
