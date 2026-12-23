// SPDX-License-Identifier: Apache-2.0

import type {ComponentType} from 'react';
import type {z} from 'zod';
import type {WidgetFrame, WidgetHeight} from './frame';

/** Keys of `C` whose values are assignable to `V`. */
type KeysMatching<C, V> = {
  [K in keyof C & string]: C[K] extends V ? K : never;
}[keyof C & string];

type WidgetSettingBase<C, K extends string> = {
  /** Config key this control edits. */
  key: K;
  /** Label shown in the designer. */
  label: string;
  /** Optional help text under the control. */
  helperText?: string;
  /** Hide the control unless this predicate is true for the current config. */
  visibleWhen?: (config: C) => boolean;
};

/**
 * Designer control generated from a widget definition.
 *
 * `key` only accepts config keys whose value matches the kind, so a boolean
 * setting cannot be bound to a string config property.
 */
export type WidgetSetting<C> =
  | (WidgetSettingBase<C, KeysMatching<C, boolean>> & {kind: 'boolean'})
  | (WidgetSettingBase<C, KeysMatching<C, string>> & {kind: 'text'})
  | (WidgetSettingBase<C, KeysMatching<C, number>> & {
      kind: 'number';
      min?: number;
      max?: number;
      step?: number;
    })
  | (WidgetSettingBase<C, KeysMatching<C, string>> & {
      kind: 'select';
      options: Array<{value: string; label: string}>;
    })
  | (WidgetSettingBase<C, KeysMatching<C, string[]>> & {
      kind: 'form-multi-select';
    });

/** Props passed to a widget's React component. */
export type WidgetRenderProps<C> = {
  /** Parsed config with defaults applied. */
  config: C;
  /** Parsed shared frame settings. */
  frame: WidgetFrame;
  /** Field label from the UI spec, if any. */
  label?: string;
  /**
   * False when the widget is scrolled away or the app is backgrounded.
   * Sensor-using widgets should mount their hooks only while this is true.
   */
  isVisible: boolean;
};

/**
 * Contract for a read-only form widget.
 *
 * A new widget is one folder plus one registration line. The forms runtime,
 * designer chooser and settings editor all read this object.
 */
export interface WidgetDefinition<S extends z.ZodObject = z.ZodObject> {
  /** Widget namespace. Built-ins use `faims-widget`; forks use their own. */
  namespace: string;
  /** Widget name within the namespace. */
  name: string;
  /** Human-readable name shown in the designer chooser. */
  displayName: string;
  /** Short description shown in the designer chooser. */
  description: string;
  /** Optional chooser sort order. */
  order?: number;
  /** Zod object schema for `component-parameters.config`. Keep it flat. */
  configSchema: S;
  /** Default config written when the widget is added in the designer. */
  defaultConfig: z.input<S>;
  /** Designer controls generated from this list. */
  settings: WidgetSetting<z.output<S>>[];
  /** Read-only React component. */
  component: ComponentType<WidgetRenderProps<z.output<S>>>;
  /** Optional frame defaults and allowed height presets. */
  frame?: {defaults?: Partial<WidgetFrame>; heights?: WidgetHeight[]};
  /**
   * Map un-migrated `component-parameters` into the nested `{config, frame}`
   * shape so older notebooks still render.
   */
  mapLegacyParameters?: (
    params: Record<string, unknown>
  ) => {config: unknown; frame?: unknown} | undefined;
}

/**
 * Identity helper so widget modules can export a typed definition.
 *
 * @param definition - Widget contract
 */
export const defineWidget = <S extends z.ZodObject>(
  definition: WidgetDefinition<S>
): WidgetDefinition<S> => definition;
