// SPDX-License-Identifier: Apache-2.0

import {Box, Typography} from '@mui/material';
import type {ReactNode} from 'react';
import {
  WIDGET_WIDTH_CSS,
  widgetFrameHeightPx,
  type WidgetFrame as WidgetFrameSettings,
} from './frame';

interface WidgetFrameProps {
  frame: WidgetFrameSettings;
  label?: string;
  helperText?: string;
  children: ReactNode;
}

/**
 * Shared chrome for every widget: width, alignment, height, variant and title.
 *
 * Do not add `transform`, `filter`, `contain`, `overflow: hidden` or `zIndex`
 * here. Map fullscreen is `position: fixed` inside this subtree, and those
 * styles would clip or trap it.
 */
export const WidgetFrame = ({
  frame,
  label,
  helperText,
  children,
}: WidgetFrameProps) => {
  const heightPx = widgetFrameHeightPx(frame);
  const showTitle = frame.showTitle && Boolean(label || helperText);
  const justify =
    frame.align === 'center'
      ? 'center'
      : frame.align === 'right'
        ? 'flex-end'
        : 'flex-start';

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: justify,
        marginBottom: 3,
        width: '100%',
      }}
    >
      <Box
        role="group"
        aria-label={label}
        sx={{
          width: {xs: '100%', sm: WIDGET_WIDTH_CSS[frame.width]},
          maxWidth: '100%',
          ...(frame.variant === 'outlined'
            ? {
                borderWidth: 1,
                borderStyle: 'solid',
                borderColor: 'divider',
                borderRadius: 1,
                p: 1.5,
              }
            : {}),
          ...(frame.variant === 'filled'
            ? {
                backgroundColor: 'grey.50',
                borderRadius: 1,
                p: 1.5,
              }
            : {}),
        }}
      >
        {showTitle && (
          <Box sx={{mb: 1}}>
            {label && (
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 'bold',
                  fontSize: {xs: '1.1rem', md: '1.25rem'},
                  mb: helperText ? 0.75 : 0,
                }}
              >
                {label}
              </Typography>
            )}
            {helperText && (
              <Typography
                variant="body2"
                sx={{
                  fontSize: {xs: '0.9rem', md: '1rem'},
                  color: 'text.secondary',
                }}
              >
                {helperText}
              </Typography>
            )}
          </Box>
        )}
        <Box
          sx={
            heightPx !== undefined
              ? {height: heightPx, minHeight: heightPx}
              : undefined
          }
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};
