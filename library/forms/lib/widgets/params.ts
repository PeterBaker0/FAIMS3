// SPDX-License-Identifier: Apache-2.0

import {
  DEFAULT_WIDGET_FRAME,
  WidgetFrameSchema,
  type WidgetFrame,
} from './frame';
import type {WidgetDefinition} from './types';

/** Result of parsing a widget's stored `component-parameters`. */
export type ParsedWidgetParameters =
  | {ok: true; config: unknown; frame: WidgetFrame}
  | {ok: false; error: string};

/**
 * Read nested `{config, frame}` from field parameters, applying a widget's
 * `mapLegacyParameters` when the nested shape is absent.
 *
 * @param widget - Registered widget definition
 * @param params - Raw `component-parameters` from the UI spec
 */
export function parseWidgetParameters(
  widget: WidgetDefinition,
  params: Record<string, unknown> | undefined
): ParsedWidgetParameters {
  const raw = params ?? {};
  let configInput: unknown = raw.config;
  let frameInput: unknown = raw.frame;

  const nestedMissing =
    configInput === undefined &&
    frameInput === undefined &&
    widget.mapLegacyParameters;
  if (nestedMissing) {
    const mapped = widget.mapLegacyParameters?.(raw);
    if (mapped) {
      configInput = mapped.config;
      frameInput = mapped.frame;
    }
  }

  const frameParsed = WidgetFrameSchema.safeParse({
    ...DEFAULT_WIDGET_FRAME,
    ...widget.frame?.defaults,
    ...(frameInput && typeof frameInput === 'object' ? frameInput : {}),
  });
  if (!frameParsed.success) {
    return {ok: false, error: frameParsed.error.message};
  }

  const configParsed = widget.configSchema.safeParse(
    configInput === undefined ? widget.defaultConfig : configInput
  );
  if (!configParsed.success) {
    return {ok: false, error: configParsed.error.message};
  }

  return {ok: true, config: configParsed.data, frame: frameParsed.data};
}

/**
 * Build the nested `component-parameters` object stored for a widget.
 *
 * @param args.widget - Widget definition
 * @param args.name - Field storage id written to `component-parameters.name`
 * @param args.label - Optional label
 * @param args.helperText - Optional helper text
 * @param args.config - Widget config (defaults to `defaultConfig`)
 * @param args.frame - Frame overrides
 */
export function buildWidgetParameters({
  widget,
  name,
  label,
  helperText,
  config,
  frame,
}: {
  widget: WidgetDefinition;
  name: string;
  label?: string;
  helperText?: string;
  config?: unknown;
  frame?: unknown;
}): Record<string, unknown> {
  const parsed = parseWidgetParameters(widget, {
    name,
    config: config ?? widget.defaultConfig,
    frame: frame ?? widget.frame?.defaults,
  });
  if (!parsed.ok) {
    throw new Error(
      `Cannot build parameters for ${widget.namespace}::${widget.name}: ${parsed.error}`
    );
  }
  return {
    name,
    label: label ?? widget.displayName,
    helperText: helperText ?? '',
    config: parsed.config,
    frame: parsed.frame,
  };
}

/**
 * True when the widget's parsed frame asks to appear in the record view.
 * Parse failures still show the widget so the configuration error is visible.
 *
 * @param widget - Registered widget
 * @param params - Raw component-parameters
 */
export function widgetShowsInRecordView(
  widget: WidgetDefinition,
  params: Record<string, unknown> | undefined
): boolean {
  const parsed = parseWidgetParameters(widget, params);
  if (!parsed.ok) {
    return true;
  }
  return parsed.frame.showInRecordView;
}
