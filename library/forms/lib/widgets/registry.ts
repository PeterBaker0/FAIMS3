// SPDX-License-Identifier: Apache-2.0

import {BUILTIN_WIDGETS} from './builtin';
import {CUSTOM_WIDGETS} from './custom';
import type {WidgetDefinition} from './types';

/** Lookup key for a widget: `namespace::name`. */
export function widgetRegistryKey({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}): string {
  return `${namespace}::${name}`;
}

const WIDGET_REGISTRY = new Map<string, WidgetDefinition<any>>();

/**
 * Register a widget. Throws if the same `namespace::name` is already present.
 *
 * @param widget - Widget definition
 */
export function registerWidget(widget: WidgetDefinition<any>): void {
  const key = widgetRegistryKey(widget);
  if (WIDGET_REGISTRY.has(key)) {
    throw new Error(`Duplicate widget registration: ${key}`);
  }
  WIDGET_REGISTRY.set(key, widget);
}

/**
 * Look up a registered widget.
 *
 * @param args.namespace - UI-spec `component-namespace`
 * @param args.name - UI-spec `component-name`
 */
export function getWidget({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}): WidgetDefinition<any> | undefined {
  return WIDGET_REGISTRY.get(widgetRegistryKey({namespace, name}));
}

/** All registered widgets, built-ins first, then custom, in registration order. */
export function listWidgets(): WidgetDefinition<any>[] {
  return Array.from(WIDGET_REGISTRY.values());
}

for (const widget of [...BUILTIN_WIDGETS, ...CUSTOM_WIDGETS]) {
  registerWidget(widget);
}
