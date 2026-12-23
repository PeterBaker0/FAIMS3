# Building a widget

Widgets are read-only displays that sit in a form beside data-collection
fields. They can show live form values, notebook records, maps, and
device sensors. They never write form data.

A new widget is one folder plus one registration line. The designer
chooser, settings inspector, form editor, preview, and record view all
pick it up from that definition.

## Contract

Define a widget with `defineWidget` from `@faims3/forms`:

```ts
import {defineWidget} from '@faims3/forms';
import {z} from 'zod';

const RecordSummaryConfigSchema = z.object({
  fieldIds: z.array(z.string()).default([]),
  showEmpty: z.boolean().default(false),
});

export const recordSummaryWidget = defineWidget({
  namespace: 'acme-widget',
  name: 'RecordSummary',
  displayName: 'Record summary',
  description: 'Lists selected field values from this record',
  configSchema: RecordSummaryConfigSchema,
  defaultConfig: {fieldIds: [], showEmpty: false},
  settings: [
    {
      kind: 'form-multi-select',
      key: 'fieldIds',
      label: 'Fields to summarise',
    },
    {kind: 'boolean', key: 'showEmpty', label: 'Show empty fields'},
  ],
  component: RecordSummaryWidget,
  frame: {
    defaults: {height: 'auto', showTitle: true, showInRecordView: true},
  },
});
```

`WidgetDefinition` fields:

| Field                         | Role                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `namespace`                   | Built-ins use `faims-widget`. Forks use their own, for example `acme-widget`. |
| `name`                        | Stable identifier within the namespace.                                       |
| `displayName` / `description` | Shown in the designer chooser.                                                |
| `configSchema`                | Flat Zod object for `component-parameters.config`.                            |
| `defaultConfig`               | Written when the widget is added in the designer.                             |
| `settings`                    | Designer controls generated from this list.                                   |
| `component`                   | Read-only React component.                                                    |
| `frame`                       | Optional defaults and allowed height presets.                                 |
| `mapLegacyParameters`         | Optional mapper so unmigrated notebooks still render.                         |

Widgets are stored as ordinary entries in `uiSpec.fields`. The marker
is `'type-returned': 'faims-widget::None'`. Shared layout lives in
`component-parameters.frame`; widget settings live in
`component-parameters.config`.

## Render props

The component receives only read-only props:

```ts
type WidgetRenderProps<C> = {
  config: C;
  frame: WidgetFrame;
  label?: string;
  isVisible: boolean;
};
```

`isVisible` is false when the widget is scrolled away or the app is
backgrounded. Sensor hooks should mount only while it is true.

Widgets never receive the TanStack form, `FormConfig`, `DataEngine`,
`trigger`, or attachment handlers.

## Live form data

Read the widget context and subscribe to values:

```ts
import {
  useWidgetContext,
  useWidgetFieldValue,
  useWidgetResolvedValues,
  useWidgetSelector,
} from '@faims3/forms';

function RecordSummaryWidget({
  config,
}: WidgetRenderProps<z.output<typeof RecordSummaryConfigSchema>>) {
  const {mode, formId, recordId} = useWidgetContext();
  const values = useWidgetSelector(formValues =>
    Object.fromEntries(
      config.fieldIds.map(fieldId => [fieldId, formValues[fieldId]?.data])
    )
  );
  const resolved = useWidgetResolvedValues();
  const first = useWidgetFieldValue(config.fieldIds[0] ?? '');
  // render `values`; never call a form setter
  return null;
}
```

- `useWidgetSelector(selector)` re-renders when the selected slice
  changes. The default equality check is lodash `isEqual`.
- `useWidgetFieldValue(fieldId)` returns that field's `data`.
- `useWidgetResolvedValues()` reads the condition-value bag, including
  parent, related, and metadata values.

In designer preview, `records` is absent. In the field app it is a
permission-filtered reader: deleted records, drafts, and records the
current user cannot see are omitted.

## Frame

Every widget is wrapped in the shared frame:

- `width`: `full` | `wide` | `half` (always 100% on the `xs` breakpoint)
- `align`: `left` | `center` | `right`
- `height`: `auto` | `small` | `medium` | `large` | `custom` (`heightPx` 120–1200)
- `variant`: `plain` | `outlined` | `filled`
- `showTitle`, `showInRecordView`

Do not put `transform`, `filter`, `contain`, `overflow: hidden`, or
`zIndex` on a wrapper around a map. Fullscreen maps use
`position: fixed` inside the widget subtree.

## Settings

Declare designer controls on the widget. Supported kinds are
`boolean`, `text`, `number`, `select`, and `form-multi-select`. Each
setting has `key`, `label`, optional `helperText`, and optional
`visibleWhen(config)`.

Only unusual editors, such as the Display text markdown editor, need a
custom component in `web/src/designer/widgets/widgetConfigEditors.tsx`.

## Sensors

Import sensor hooks from the widget API, not from internal modules:

```ts
import {
  useCurrentLocation,
  useDeviceHeading,
  hasWebCompassPermissionPrompt,
  requestWebCompassPermission,
} from '@faims3/forms';
```

Mount the component that calls those hooks only while `isVisible` is
true. Do not call `setCompassCaptureFallback` or
`writeCachedCompassAvailability` from a widget: that shared state would
push Take bearing fields into manual entry.

## Fork registration

Built-in widgets live in `library/forms/lib/widgets/builtin`. A fork
adds widgets in `library/forms/lib/widgets/custom/index.ts`:

```ts
import type {WidgetDefinition} from '../types';
import {recordSummaryWidget} from './RecordSummary';

export const CUSTOM_WIDGETS: WidgetDefinition<any>[] = [recordSummaryWidget];
```

That is the only file a fork needs to edit. Runtime loading of widget
code is not supported; registration is a build-time step.

## Complete record-summary example

```tsx
// library/forms/lib/widgets/custom/RecordSummary/index.tsx
import {Stack, Typography} from '@mui/material';
import {z} from 'zod';
import {
  defineWidget,
  useWidgetSelector,
  type WidgetRenderProps,
} from '@faims3/forms';

const RecordSummaryConfigSchema = z.object({
  fieldIds: z.array(z.string()).default([]),
  showEmpty: z.boolean().default(false),
});

type RecordSummaryConfig = z.output<typeof RecordSummaryConfigSchema>;

function RecordSummaryWidget({config}: WidgetRenderProps<RecordSummaryConfig>) {
  const rows = useWidgetSelector(values =>
    config.fieldIds
      .map(fieldId => ({
        fieldId,
        value: values[fieldId]?.data,
      }))
      .filter(
        row => config.showEmpty || (row.value != null && row.value !== '')
      )
  );

  if (rows.length === 0) {
    return <Typography color="text.secondary">No values yet.</Typography>;
  }

  return (
    <Stack spacing={0.5}>
      {rows.map(row => (
        <Typography key={row.fieldId}>
          {row.fieldId}: {String(row.value ?? '')}
        </Typography>
      ))}
    </Stack>
  );
}

export const recordSummaryWidget = defineWidget({
  namespace: 'acme-widget',
  name: 'RecordSummary',
  displayName: 'Record summary',
  description: 'Lists selected field values from this record',
  configSchema: RecordSummaryConfigSchema,
  defaultConfig: {fieldIds: [], showEmpty: false},
  settings: [{kind: 'boolean', key: 'showEmpty', label: 'Show empty fields'}],
  component: RecordSummaryWidget,
});
```

The shipped summary-statistics widget is this example; it is not
registered as a built-in.

## Built-in widgets

| Widget       | Purpose                                                     |
| ------------ | ----------------------------------------------------------- |
| Display text | Formatted instructions. Replaces the former RichText field. |
| Compass      | Live device heading, using the same dial as Take bearing.   |
| Overview map | Embedded map of this record and optionally other records.   |
