// SPDX-License-Identifier: Apache-2.0

import {z} from 'zod';

/** Horizontal size of a widget inside the form's vertical list. */
export const WidgetWidthSchema = z.enum(['full', 'wide', 'half']);
export type WidgetWidth = z.infer<typeof WidgetWidthSchema>;

/** Horizontal alignment when the widget is narrower than the form. */
export const WidgetAlignSchema = z.enum(['left', 'center', 'right']);
export type WidgetAlign = z.infer<typeof WidgetAlignSchema>;

/** Named height presets, plus `auto` and a custom pixel height. */
export const WidgetHeightSchema = z.enum([
  'auto',
  'small',
  'medium',
  'large',
  'custom',
]);
export type WidgetHeight = z.infer<typeof WidgetHeightSchema>;

/** Visual chrome around the widget body. */
export const WidgetVariantSchema = z.enum(['plain', 'outlined', 'filled']);
export type WidgetVariant = z.infer<typeof WidgetVariantSchema>;

/** Pixel heights for the named presets. */
export const WIDGET_HEIGHT_PX: Record<
  Exclude<WidgetHeight, 'auto' | 'custom'>,
  number
> = {
  small: 200,
  medium: 320,
  large: 480,
};

/** CSS widths for the named width presets. Always 100% on the xs breakpoint. */
export const WIDGET_WIDTH_CSS: Record<WidgetWidth, string> = {
  full: '100%',
  wide: '75%',
  half: '50%',
};

export const WIDGET_HEIGHT_PX_MIN = 120;
export const WIDGET_HEIGHT_PX_MAX = 1200;

/**
 * Shared layout and chrome settings stored in `component-parameters.frame`.
 * Every key is defaulted so a missing frame still renders.
 */
export const WidgetFrameSchema = z.object({
  width: WidgetWidthSchema.default('full'),
  align: WidgetAlignSchema.default('left'),
  height: WidgetHeightSchema.default('auto'),
  heightPx: z
    .number()
    .int()
    .min(WIDGET_HEIGHT_PX_MIN)
    .max(WIDGET_HEIGHT_PX_MAX)
    .optional(),
  variant: WidgetVariantSchema.default('plain'),
  showTitle: z.boolean().default(true),
  showInRecordView: z.boolean().default(true),
});

export type WidgetFrame = z.output<typeof WidgetFrameSchema>;
export type WidgetFrameInput = z.input<typeof WidgetFrameSchema>;

/** Default frame used when a widget does not override any keys. */
export const DEFAULT_WIDGET_FRAME: WidgetFrame = WidgetFrameSchema.parse({});

/**
 * Resolve the pixel height a frame should occupy, or `undefined` for `auto`.
 *
 * @param frame - Parsed frame
 */
export function widgetFrameHeightPx(frame: WidgetFrame): number | undefined {
  if (frame.height === 'auto') {
    return undefined;
  }
  if (frame.height === 'custom') {
    return frame.heightPx ?? WIDGET_HEIGHT_PX.medium;
  }
  return WIDGET_HEIGHT_PX[frame.height];
}
