// SPDX-License-Identifier: Apache-2.0

import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import {
  getWidget,
  parseWidgetParameters,
  type WidgetFrameSettings,
} from '@faims3/forms';
import {useAppDispatch, useAppSelector} from '../../state/hooks';
import {withUpdatedField} from '../../features/fields/shared/updateField';
import {fieldUpdated} from '../../store/slices/uiSpec';
import {selectUiViewSets} from '../../store/selectors';
import {widgetConfigEditors} from '../../widgets/widgetConfigEditors';
import {BaseFieldEditor} from './BaseFieldEditor';

const WIDTH_OPTIONS = [
  {value: 'full', label: 'Full'},
  {value: 'wide', label: 'Wide'},
  {value: 'half', label: 'Half'},
] as const;

const ALIGN_OPTIONS = [
  {value: 'left', label: 'Left'},
  {value: 'center', label: 'Center'},
  {value: 'right', label: 'Right'},
] as const;

const HEIGHT_OPTIONS = [
  {value: 'auto', label: 'Auto'},
  {value: 'small', label: 'Small'},
  {value: 'medium', label: 'Medium'},
  {value: 'large', label: 'Large'},
  {value: 'custom', label: 'Custom'},
] as const;

const VARIANT_OPTIONS = [
  {value: 'plain', label: 'Plain'},
  {value: 'outlined', label: 'Outlined'},
  {value: 'filled', label: 'Filled'},
] as const;

/**
 * Generated inspector for a widget field: shared frame controls, then
 * settings declared on the widget definition.
 */
export const WidgetFieldEditor = ({fieldName}: {fieldName: string}) => {
  const field = useAppSelector(
    state => state.notebook.uiSpec.present.fields[fieldName]
  );
  const viewsets = useAppSelector(selectUiViewSets);
  const dispatch = useAppDispatch();
  const widget = getWidget({
    namespace: field['component-namespace'],
    name: field['component-name'],
  });

  if (!widget) {
    return (
      <BaseFieldEditor
        fieldName={fieldName}
        showExtraConfig={false}
        showCondition
      >
        <Typography color="error">Unknown widget type.</Typography>
      </BaseFieldEditor>
    );
  }

  const params = field['component-parameters'] as Record<string, unknown>;
  const parsed = parseWidgetParameters(widget, params);
  const frame: WidgetFrameSettings = parsed.ok
    ? parsed.frame
    : {
        width: 'full',
        align: 'left',
        height: 'auto',
        variant: 'plain',
        showTitle: true,
        showInRecordView: true,
      };
  const config = (parsed.ok ? parsed.config : widget.defaultConfig) as Record<
    string,
    unknown
  >;
  const allowedHeights = widget.frame?.heights;
  const heightOptions = HEIGHT_OPTIONS.filter(
    option => !allowedHeights || allowedHeights.includes(option.value)
  );
  const customEditor =
    widgetConfigEditors[`${widget.namespace}::${widget.name}`];

  const update = (next: {
    frame?: Partial<WidgetFrameSettings>;
    config?: Record<string, unknown>;
  }) => {
    const newField = withUpdatedField(field, nextField => {
      const nextParams = nextField['component-parameters'] as Record<
        string,
        unknown
      >;
      nextParams.frame = {...frame, ...next.frame};
      nextParams.config = {...config, ...next.config};
    });
    dispatch(fieldUpdated({fieldName, newField}));
  };

  return (
    <BaseFieldEditor
      fieldName={fieldName}
      showExtraConfig={false}
      showCondition
    >
      <Grid container spacing={2}>
        <Grid size={{xs: 12, sm: 6}}>
          <FormControl fullWidth size="small">
            <InputLabel id={`${fieldName}-width`}>Width</InputLabel>
            <Select
              labelId={`${fieldName}-width`}
              label="Width"
              value={frame.width}
              onChange={event =>
                update({
                  frame: {width: event.target.value as typeof frame.width},
                })
              }
            >
              {WIDTH_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{xs: 12, sm: 6}}>
          <FormControl fullWidth size="small">
            <InputLabel id={`${fieldName}-align`}>Align</InputLabel>
            <Select
              labelId={`${fieldName}-align`}
              label="Align"
              value={frame.align}
              onChange={event =>
                update({
                  frame: {align: event.target.value as typeof frame.align},
                })
              }
            >
              {ALIGN_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{xs: 12, sm: 6}}>
          <FormControl fullWidth size="small">
            <InputLabel id={`${fieldName}-height`}>Height</InputLabel>
            <Select
              labelId={`${fieldName}-height`}
              label="Height"
              value={frame.height}
              onChange={event =>
                update({
                  frame: {height: event.target.value as typeof frame.height},
                })
              }
            >
              {heightOptions.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        {frame.height === 'custom' && (
          <Grid size={{xs: 12, sm: 6}}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Height (px)"
              value={frame.heightPx ?? 320}
              slotProps={{htmlInput: {min: 120, max: 1200}}}
              onChange={event =>
                update({frame: {heightPx: Number(event.target.value)}})
              }
            />
          </Grid>
        )}
        <Grid size={{xs: 12, sm: 6}}>
          <FormControl fullWidth size="small">
            <InputLabel id={`${fieldName}-variant`}>Style</InputLabel>
            <Select
              labelId={`${fieldName}-variant`}
              label="Style"
              value={frame.variant}
              onChange={event =>
                update({
                  frame: {variant: event.target.value as typeof frame.variant},
                })
              }
            >
              {VARIANT_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{xs: 12, sm: 6}}>
          <FormControlLabel
            control={
              <Checkbox
                checked={frame.showTitle}
                onChange={event =>
                  update({frame: {showTitle: event.target.checked}})
                }
              />
            }
            label="Show title"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={frame.showInRecordView}
                onChange={event =>
                  update({frame: {showInRecordView: event.target.checked}})
                }
              />
            }
            label="Show in record view"
          />
        </Grid>
        {customEditor
          ? customEditor({
              config,
              onChange: nextConfig => update({config: nextConfig}),
            })
          : widget.settings.map(setting => (
              <GeneratedSetting
                key={setting.key}
                setting={setting}
                config={config}
                formIds={Object.keys(viewsets)}
                formLabels={Object.fromEntries(
                  Object.entries(viewsets).map(([id, viewset]) => [
                    id,
                    viewset.label,
                  ])
                )}
                onChange={value => update({config: {[setting.key]: value}})}
              />
            ))}
      </Grid>
    </BaseFieldEditor>
  );
};

function GeneratedSetting({
  setting,
  config,
  formIds,
  formLabels,
  onChange,
}: {
  setting: {
    kind: 'boolean' | 'text' | 'number' | 'select' | 'form-multi-select';
    key: string;
    label: string;
    helperText?: string;
    visibleWhen?: (config: Record<string, unknown>) => boolean;
    min?: number;
    max?: number;
    step?: number;
    options?: Array<{value: string; label: string}>;
  };
  config: Record<string, unknown>;
  formIds: string[];
  formLabels: Record<string, string>;
  onChange: (value: unknown) => void;
}) {
  if (setting.visibleWhen && !setting.visibleWhen(config)) {
    return null;
  }

  const value = config[setting.key];

  if (setting.kind === 'boolean') {
    return (
      <Grid size={12}>
        <FormControlLabel
          control={
            <Checkbox
              checked={Boolean(value)}
              onChange={event => onChange(event.target.checked)}
            />
          }
          label={setting.label}
        />
        {setting.helperText && (
          <FormHelperText>{setting.helperText}</FormHelperText>
        )}
      </Grid>
    );
  }

  if (setting.kind === 'text') {
    return (
      <Grid size={12}>
        <TextField
          fullWidth
          size="small"
          label={setting.label}
          helperText={setting.helperText}
          value={typeof value === 'string' ? value : ''}
          onChange={event => onChange(event.target.value)}
        />
      </Grid>
    );
  }

  if (setting.kind === 'number') {
    return (
      <Grid size={12}>
        <TextField
          fullWidth
          size="small"
          type="number"
          label={setting.label}
          helperText={setting.helperText}
          value={typeof value === 'number' ? value : ''}
          slotProps={{
            htmlInput: {
              min: setting.min,
              max: setting.max,
              step: setting.step,
            },
          }}
          onChange={event => onChange(Number(event.target.value))}
        />
      </Grid>
    );
  }

  if (setting.kind === 'select') {
    return (
      <Grid size={12}>
        <FormControl fullWidth size="small">
          <InputLabel>{setting.label}</InputLabel>
          <Select
            label={setting.label}
            value={typeof value === 'string' ? value : ''}
            onChange={event => onChange(event.target.value)}
          >
            {(setting.options ?? []).map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {setting.helperText && (
          <FormHelperText>{setting.helperText}</FormHelperText>
        )}
      </Grid>
    );
  }

  const selected = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
  return (
    <Grid size={12}>
      <FormControl fullWidth size="small">
        <InputLabel>{setting.label}</InputLabel>
        <Select
          multiple
          label={setting.label}
          value={selected}
          onChange={event =>
            onChange(
              typeof event.target.value === 'string'
                ? event.target.value.split(',')
                : event.target.value
            )
          }
        >
          {formIds.map(id => (
            <MenuItem key={id} value={id}>
              {formLabels[id] ?? id}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {setting.helperText && (
        <FormHelperText>{setting.helperText}</FormHelperText>
      )}
    </Grid>
  );
}
