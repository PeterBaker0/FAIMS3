// SPDX-License-Identifier: Apache-2.0

import {ThemeProvider} from '@mui/material/styles';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {ReactNode} from 'react';
import {Provider} from 'react-redux';
import {describe, expect, it, vi} from 'vitest';
import {createDesignerStore} from '../../createDesignerStore';
import {getFieldSpec} from '../../fields';
import {CURRENT_NOTEBOOK_UI_SCHEMA_VERSION} from '../../state/initial';
import {fieldConditionChanged, loaded} from '../../store/slices/uiSpec';
import globalTheme from '../../theme/index';
import {ConditionType} from '../../types/condition';
import {WidgetFieldEditor} from './WidgetFieldEditor';

vi.mock('../mdx-editor', () => ({
  MdxEditor: () => null,
}));

const DISPLAY_TEXT_ID = 'display-text';
const TEXT_ID = 'site-name';
const DISPLAY_TEXT_KEY = 'faims-widget::DisplayText';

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

const storeWithDisplayTextAndText = () => {
  const store = createDesignerStore();
  const displayText = getFieldSpec(DISPLAY_TEXT_KEY);
  displayText['component-parameters'].name = DISPLAY_TEXT_ID;
  displayText['component-parameters'].label = 'Safety warning';
  const text = getFieldSpec('TextField');
  text['component-parameters'].name = TEXT_ID;
  text['component-parameters'].label = 'Site name';

  store.dispatch(
    loaded({
      fields: {[DISPLAY_TEXT_ID]: displayText, [TEXT_ID]: text},
      views: {
        sectionA: {label: 'Section A', fields: [DISPLAY_TEXT_ID, TEXT_ID]},
      },
      viewsets: {
        formA: {label: 'Form A', views: ['sectionA'], summary_fields: []},
      },
      visible_types: ['formA'],
      settings: {showQrCodeButton: false},
      schemaVersion: CURRENT_NOTEBOOK_UI_SCHEMA_VERSION,
    })
  );
  return store;
};

describe('DisplayText widget visibility conditions', () => {
  it('shows the condition control without the data-entry extra settings', async () => {
    const store = storeWithDisplayTextAndText();

    render(
      <WithProviders store={store}>
        <WidgetFieldEditor fieldName={DISPLAY_TEXT_ID} />
      </WithProviders>
    );

    expect(screen.getByRole('button', {name: 'Add condition'})).toBeDefined();
    expect(screen.queryByText('Required')).toBeNull();
    expect(screen.queryByText('Annotation')).toBeNull();
    expect(screen.queryByText('Uncertainty')).toBeNull();
    expect(screen.queryByText('Copy value to new records')).toBeNull();

    fireEvent.click(screen.getByRole('button', {name: 'Add condition'}));
    expect(await screen.findByRole('dialog')).toBeDefined();
    expect(screen.getByTestId('field-input')).toBeDefined();
  });

  it('saves a condition through the modal and clears it from the field', async () => {
    const store = storeWithDisplayTextAndText();

    render(
      <WithProviders store={store}>
        <WidgetFieldEditor fieldName={DISPLAY_TEXT_ID} />
      </WithProviders>
    );

    const savedCondition: ConditionType = {
      field: TEXT_ID,
      operator: 'equal',
      value: 'Example site',
    };
    store.dispatch(
      fieldConditionChanged({
        fieldName: DISPLAY_TEXT_ID,
        condition: savedCondition,
      })
    );
    await waitFor(() => {
      expect(
        screen.getByRole('button', {name: 'Update condition'})
      ).toBeDefined();
    });
    await waitFor(() => {
      expect(
        store.getState().notebook.uiSpec.present.fields[DISPLAY_TEXT_ID]
          .condition
      ).toStrictEqual(savedCondition);
    });
    expect(
      screen.getByRole('button', {name: 'Update condition'})
    ).toBeDefined();
    expect(screen.getByText('Show this field if')).toBeDefined();

    store.dispatch(
      fieldConditionChanged({fieldName: DISPLAY_TEXT_ID, condition: null})
    );

    await waitFor(() => {
      expect(
        'condition' in
          store.getState().notebook.uiSpec.present.fields[DISPLAY_TEXT_ID]
      ).toBe(false);
    });
    expect(screen.getByRole('button', {name: 'Add condition'})).toBeDefined();
  });

  it('does not offer a condition source for the DisplayText widget itself', async () => {
    const store = storeWithDisplayTextAndText();

    render(
      <WithProviders store={store}>
        <WidgetFieldEditor fieldName={DISPLAY_TEXT_ID} />
      </WithProviders>
    );
    fireEvent.click(screen.getByRole('button', {name: 'Add condition'}));

    const fieldInput = within(screen.getByTestId('field-input')).getByRole(
      'combobox'
    );
    fireEvent.focus(fieldInput);
    fireEvent.keyDown(fieldInput, {key: 'ArrowDown'});
    const options = await screen.findAllByRole('option');
    expect(options.map(option => option.textContent)).not.toContain(
      'Safety warning'
    );
  });
});
