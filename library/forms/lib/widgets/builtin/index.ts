// SPDX-License-Identifier: Apache-2.0

import type {WidgetDefinition} from '../types';

/**
 * Widgets shipped with FAIMS. Add a new built-in by importing its definition
 * and appending it here.
 *
 * Phase 1 registers none; DisplayText, Compass and OverviewMap are added in
 * later phases.
 */
export const BUILTIN_WIDGETS: WidgetDefinition<any>[] = [];
