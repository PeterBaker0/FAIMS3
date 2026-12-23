// SPDX-License-Identifier: Apache-2.0

import type {FieldInfo} from '../fieldRegistry/types';
import type {WidgetDefinition} from './types';

/**
 * Field component is unused: `Field.tsx` branches to `WidgetHost` before
 * rendering `fieldInfo.component`. A stub keeps the `FieldInfo` contract.
 */
const UnusedWidgetFieldComponent = () => null;

/**
 * Record-view renderer is unused: `DataView` renders widgets through
 * `WidgetHost`. A stub keeps the `FieldInfo` contract.
 */
const UnusedWidgetViewComponent = () => null;

/**
 * Convert a {@link WidgetDefinition} into a {@link FieldInfo} so widgets live
 * in the same registry as fields. Widgets return no value, never block
 * completion, and are excluded from parent-field display.
 *
 * @param widget - Widget definition
 */
export function toFieldInfo(widget: WidgetDefinition<any>): FieldInfo {
  return {
    namespace: widget.namespace,
    name: widget.name,
    returns: null,
    component: UnusedWidgetFieldComponent,
    view: {
      component: UnusedWidgetViewComponent,
      config: {},
      attributes: {bypassNullChecks: true, singleColumn: true},
    },
    isCompleteFunction: () => true,
    excludeFromParentDisplay: true,
    widget,
  };
}
