// SPDX-License-Identifier: Apache-2.0

import type {WidgetDefinition} from '../types';

/**
 * Fork-specific widgets.
 *
 * This is the only file a fork needs to edit to add widgets: import the
 * definition and append it to this array. Built-ins stay in `../builtin`.
 */
export const CUSTOM_WIDGETS: WidgetDefinition<any>[] = [];
