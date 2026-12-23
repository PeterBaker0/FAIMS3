// SPDX-License-Identifier: Apache-2.0
import '@testing-library/jest-dom/vitest';
import type {UiSpecModel} from '@faims3/data-model';
import {WIDGET_TYPE_RETURNED} from '@faims3/data-model';
import {useForm} from '@tanstack/react-form';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {z} from 'zod';
import {FIELD_REGISTRY, buildRegistryKey} from '../fieldRegistry/registryApi';
import '../fieldRegistry/registry';
import {Field} from '../formModule/Field';
import {PreviewFormManager} from '../formModule/formManagers/PreviewFormManager';
import type {FaimsForm} from '../formModule/types';
import {DataView} from '../rendering/DataView';
import {defineWidget, type WidgetDefinition} from './types';
import {registerWidget} from './registry';
import {toFieldInfo} from './toFieldInfo';
import {
  createTanStackWidgetFormSource,
  useWidgetFieldValue,
  WidgetContextProvider,
  type WidgetContextValue,
} from './WidgetContext';
import {WidgetHost} from './WidgetHost';

const AverageConfigSchema = z.object({
  fieldA: z.string(),
  fieldB: z.string(),
});

const renderCounts = {average: 0, unrelated: 0};

function AverageWidgetComponent({
  config,
}: {
  config: {fieldA: string; fieldB: string};
}) {
  renderCounts.average += 1;
  const a = Number(useWidgetFieldValue(config.fieldA) ?? 0);
  const b = Number(useWidgetFieldValue(config.fieldB) ?? 0);
  return <div data-testid="average-widget">{(a + b) / 2}</div>;
}

const AverageWidget = defineWidget({
  namespace: 'test-widget',
  name: 'Average',
  displayName: 'Average',
  description: 'Averages two number fields',
  configSchema: AverageConfigSchema,
  defaultConfig: {fieldA: 'a', fieldB: 'b'},
  settings: [
    {kind: 'text', key: 'fieldA', label: 'Field A'},
    {kind: 'text', key: 'fieldB', label: 'Field B'},
  ],
  component: AverageWidgetComponent,
});

const HiddenAverageWidget = defineWidget({
  ...AverageWidget,
  name: 'HiddenAverage',
  frame: {defaults: {showInRecordView: false, showTitle: false}},
  component: () => {
    renderCounts.unrelated += 1;
    return <div data-testid="hidden-average">hidden</div>;
  },
});

const ThrowingWidget = defineWidget({
  namespace: 'test-widget',
  name: 'Throwing',
  displayName: 'Throwing',
  description: 'Throws on render',
  configSchema: z.object({}),
  defaultConfig: {},
  settings: [],
  component: () => {
    throw new Error('widget boom');
  },
});

function registerTestWidget(widget: WidgetDefinition<any>) {
  registerWidget(widget);
  const key = buildRegistryKey(widget);
  if (FIELD_REGISTRY.has(key)) {
    throw new Error(`Field registry already has ${key}`);
  }
  FIELD_REGISTRY.set(key, toFieldInfo(widget));
}

registerTestWidget(AverageWidget);
registerTestWidget(HiddenAverageWidget);
registerTestWidget(ThrowingWidget);

const mapConfig = () => ({
  mapSource: '',
  mapSourceKey: '',
  mapStyle: 'basic' as const,
});

function widgetField({
  id,
  name,
  config,
  frame,
}: {
  id: string;
  name: string;
  config: Record<string, unknown>;
  frame?: Record<string, unknown>;
}) {
  return {
    'component-namespace': 'test-widget',
    'component-name': name,
    'type-returned': WIDGET_TYPE_RETURNED,
    exportName: id,
    'component-parameters': {
      name: id,
      label: name,
      config,
      frame: frame ?? {showTitle: false},
    },
  };
}

function numberField(id: string) {
  return {
    'component-namespace': 'faims-custom',
    'component-name': 'NumberField',
    'type-returned': 'faims-core::Number',
    exportName: id,
    'component-parameters': {
      name: id,
      label: id,
      required: false,
    },
  };
}

function makeUiSpec(
  fields: UiSpecModel['fields'],
  fieldIds: string[]
): UiSpecModel {
  return {
    schemaVersion: '1.0.1',
    fields,
    views: {
      section1: {label: 'Section', fields: fieldIds},
    },
    viewsets: {
      form1: {label: 'Form', views: ['section1']},
    },
    visible_types: ['form1'],
  } as UiSpecModel;
}

afterEach(() => {
  renderCounts.average = 0;
  renderCounts.unrelated = 0;
});

describe('widget core', () => {
  it('throws on duplicate widget registration', () => {
    expect(() => registerWidget(AverageWidget)).toThrow(
      /Duplicate widget registration/
    );
  });

  it('updates when another field changes and ignores unrelated changes', async () => {
    const uiSpec = makeUiSpec(
      {
        a: numberField('a'),
        b: numberField('b'),
        note: {
          'component-namespace': 'faims-custom',
          'component-name': 'TextField',
          'type-returned': 'faims-core::String',
          exportName: 'note',
          'component-parameters': {name: 'note', label: 'Note'},
        },
        avg: widgetField({
          id: 'avg',
          name: 'Average',
          config: {fieldA: 'a', fieldB: 'b'},
        }),
      },
      ['a', 'b', 'note', 'avg']
    );

    const Harness = () => {
      const form = useForm({
        defaultValues: {
          a: {data: 2},
          b: {data: 4},
          note: {data: ''},
        },
      }) as unknown as FaimsForm;
      const context: WidgetContextValue = {
        mode: 'edit',
        formId: 'form1',
        uiSpec,
        form: createTanStackWidgetFormSource(form),
        getMapConfig: mapConfig,
      };
      return (
        <WidgetContextProvider value={context}>
          <WidgetHost
            fieldId="avg"
            fieldSpec={uiSpec.fields.avg}
            widget={AverageWidget}
          />
          <button
            type="button"
            onClick={() => form.setFieldValue('note', {data: 'hello'} as never)}
          >
            change note
          </button>
          <button
            type="button"
            onClick={() => form.setFieldValue('a', {data: 6} as never)}
          >
            change a
          </button>
        </WidgetContextProvider>
      );
    };

    render(<Harness />);
    expect(await screen.findByTestId('average-widget')).toHaveTextContent('3');
    const rendersAfterMount = renderCounts.average;

    await userEvent.click(screen.getByText('change note'));
    expect(renderCounts.average).toBe(rendersAfterMount);

    await userEvent.click(screen.getByText('change a'));
    await waitFor(() => {
      expect(screen.getByTestId('average-widget')).toHaveTextContent('5');
    });
  });

  it('never adds a key to form values and never triggers a save', async () => {
    const commit = vi.fn(async () => undefined);
    const uiSpec = makeUiSpec(
      {
        a: numberField('a'),
        avg: widgetField({
          id: 'avg',
          name: 'Average',
          config: {fieldA: 'a', fieldB: 'a'},
        }),
      },
      ['a', 'avg']
    );

    const Harness = () => {
      const form = useForm({
        defaultValues: {a: {data: 4}},
      }) as unknown as FaimsForm;
      const context: WidgetContextValue = {
        mode: 'edit',
        formId: 'form1',
        uiSpec,
        form: createTanStackWidgetFormSource(form),
        getMapConfig: mapConfig,
      };
      return (
        <WidgetContextProvider value={context}>
          <Field
            fieldId="avg"
            fieldSpec={uiSpec.fields.avg}
            form={form}
            config={
              {
                mode: 'full',
                layout: 'inline',
                platform: 'web',
                mapConfig,
                trigger: {commit},
              } as never
            }
          />
          <button
            type="button"
            onClick={() => {
              (window as unknown as {formValues: unknown}).formValues =
                form.state.values;
            }}
          >
            snapshot
          </button>
        </WidgetContextProvider>
      );
    };

    render(<Harness />);
    expect(await screen.findByTestId('average-widget')).toHaveTextContent('4');
    await userEvent.click(screen.getByText('snapshot'));
    const values = (window as unknown as {formValues: Record<string, unknown>})
      .formValues;
    expect(Object.keys(values)).toEqual(['a']);
    expect(commit).not.toHaveBeenCalled();
  });

  it('contains a bad config and a throwing component', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const uiSpec = makeUiSpec(
      {
        bad: widgetField({
          id: 'bad',
          name: 'Average',
          config: {fieldA: 1},
        }),
        boom: widgetField({
          id: 'boom',
          name: 'Throwing',
          config: {},
        }),
      },
      ['bad', 'boom']
    );

    const context: WidgetContextValue = {
      mode: 'preview',
      formId: 'form1',
      uiSpec,
      form: {
        subscribe: () => () => undefined,
        getValues: () => ({}),
      },
      getMapConfig: mapConfig,
    };

    render(
      <WidgetContextProvider value={context}>
        <WidgetHost
          fieldId="bad"
          fieldSpec={uiSpec.fields.bad}
          widget={AverageWidget}
        />
        <WidgetHost
          fieldId="boom"
          fieldSpec={uiSpec.fields.boom}
          widget={ThrowingWidget}
        />
        <div>form still here</div>
      </WidgetContextProvider>
    );

    expect(
      screen.getByText('This widget is not configured correctly')
    ).toBeInTheDocument();
    expect(
      screen.getByText('This widget could not be displayed.')
    ).toBeInTheDocument();
    expect(screen.getByText('form still here')).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('renders in preview and record view, and hides when showInRecordView is false', async () => {
    const uiSpec = makeUiSpec(
      {
        a: numberField('a'),
        b: numberField('b'),
        avg: widgetField({
          id: 'avg',
          name: 'Average',
          config: {fieldA: 'a', fieldB: 'b'},
        }),
        hiddenAvg: widgetField({
          id: 'hiddenAvg',
          name: 'HiddenAverage',
          config: {fieldA: 'a', fieldB: 'b'},
          frame: {showInRecordView: false, showTitle: false},
        }),
      },
      ['a', 'b', 'avg', 'hiddenAvg']
    );

    const {unmount} = render(
      <PreviewFormManager
        formName="form1"
        uiSpec={uiSpec}
        layout="inline"
        mapConfig={mapConfig}
        initialFormData={{a: {data: 1}, b: {data: 3}}}
      />
    );
    expect(await screen.findByTestId('average-widget')).toHaveTextContent('2');
    unmount();

    render(
      <DataView
        viewsetId="form1"
        uiSpecification={uiSpec}
        hydratedRecord={
          {
            _id: 'rec1',
            _rev: '1',
            created: '2020-01-01T00:00:00.000Z',
            createdBy: 'user',
            updatedAt: '2020-01-01T00:00:00.000Z',
            revisions: ['rev1'],
            heads: ['rev1'],
            formId: 'form1',
          } as never
        }
        hrid="HRID"
        formData={{a: {data: 1}, b: {data: 3}}}
        config={{}}
        trace={[]}
        tools={
          {
            getMapConfig: mapConfig,
            navigateToRecord: () => undefined,
            getRecordRoute: () => '',
            getDataEngine: () => ({}) as never,
            getAttachmentService: () => ({}) as never,
            editRecordButtonComponent: () => null,
          } as never
        }
      />
    );

    expect(await screen.findByTestId('average-widget')).toHaveTextContent('2');
    expect(screen.queryByTestId('hidden-average')).not.toBeInTheDocument();
  });
});
