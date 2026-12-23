// SPDX-License-Identifier: Apache-2.0

export {BUILTIN_WIDGETS} from './builtin';
export {CUSTOM_WIDGETS} from './custom';
export {
  DEFAULT_WIDGET_FRAME,
  WIDGET_HEIGHT_PX,
  WIDGET_HEIGHT_PX_MAX,
  WIDGET_HEIGHT_PX_MIN,
  WIDGET_WIDTH_CSS,
  WidgetFrameSchema,
  widgetFrameHeightPx,
  type WidgetAlign,
  type WidgetFrame as WidgetFrameSettings,
  type WidgetFrameInput,
  type WidgetHeight,
  type WidgetVariant,
  type WidgetWidth,
} from './frame';
export {
  buildWidgetParameters,
  parseWidgetParameters,
  widgetShowsInRecordView,
  type ParsedWidgetParameters,
} from './params';
export {
  getWidget,
  listWidgets,
  registerWidget,
  widgetRegistryKey,
} from './registry';
export {toFieldInfo} from './toFieldInfo';
export {
  defineWidget,
  type WidgetDefinition,
  type WidgetRenderProps,
  type WidgetSetting,
} from './types';
export {
  WidgetContextProvider,
  createStaticWidgetFormSource,
  createTanStackWidgetFormSource,
  useWidgetContext,
  useWidgetFieldValue,
  useWidgetResolvedValues,
  useWidgetSelector,
} from './WidgetContext';
export type {
  WidgetContextValue,
  WidgetFormSource,
  WidgetRecordReader,
} from './contextTypes';
export {WidgetErrorBoundary} from './WidgetErrorBoundary';
export {WidgetFrame} from './WidgetFrame';
export {WidgetHost} from './WidgetHost';
export * from './device';
