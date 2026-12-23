// SPDX-License-Identifier: Apache-2.0

/**
 * Shared widget markers.
 *
 * Widgets are stored as entries in `uiSpec.fields` so ordering, sections,
 * visibility conditions and designer undo keep working. The API cannot import
 * the React field registry, so this `type-returned` value is how any widget —
 * including a fork's — is recognised. The type maps to no expression type, so
 * widgets cannot be referenced from computed expressions.
 */

/** Stored `type-returned` for every widget field. */
export const WIDGET_TYPE_RETURNED = 'faims-widget::None';

/** Namespace used by widgets shipped with FAIMS. Forks use their own. */
export const BUILTIN_WIDGET_NAMESPACE = 'faims-widget';

/** Canonical identity of the DisplayText widget that replaces RichText. */
export const DISPLAY_TEXT_WIDGET = {
  namespace: BUILTIN_WIDGET_NAMESPACE,
  name: 'DisplayText',
} as const;

/**
 * True when a UI-spec field is a widget rather than a data-entry control.
 *
 * @param field - Field definition, or a partial with `type-returned`
 */
export const isWidgetField = (field?: {'type-returned'?: string}): boolean =>
  field?.['type-returned'] === WIDGET_TYPE_RETURNED;
