// SPDX-License-Identifier: Apache-2.0

import type {WidgetDefinition} from '../types';
import {compassWidget} from './Compass';
import {displayTextWidget} from './DisplayText';
import {overviewMapWidget} from './OverviewMap';

/**
 * Widgets shipped with FAIMS. Add a new built-in by importing its definition
 * and appending it here.
 */
export const BUILTIN_WIDGETS: WidgetDefinition<any>[] = [
  displayTextWidget,
  compassWidget,
  overviewMapWidget,
];
