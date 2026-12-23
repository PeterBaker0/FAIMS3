// SPDX-License-Identifier: Apache-2.0

import {z} from 'zod';
import {RichTextContent} from '../../../components/RichText';
import {defineWidget} from '../../types';

/** Config for the DisplayText widget. */
export const DisplayTextConfigSchema = z.object({
  /** Markdown body rendered by this widget (may include safe HTML). */
  content: z.string().default(''),
});

export type DisplayTextConfig = z.output<typeof DisplayTextConfigSchema>;

function DisplayTextWidget({config}: {config: DisplayTextConfig}) {
  return <RichTextContent content={config.content} />;
}

/**
 * Read-only formatted text. Replaces the RichText field.
 */
export const displayTextWidget = defineWidget({
  namespace: 'faims-widget',
  name: 'DisplayText',
  displayName: 'Display text',
  description: 'Add formatted text to your form',
  order: 17,
  configSchema: DisplayTextConfigSchema,
  defaultConfig: {content: ''},
  settings: [],
  component: DisplayTextWidget,
  frame: {
    defaults: {
      variant: 'plain',
      height: 'auto',
      showTitle: false,
      showInRecordView: true,
    },
  },
  mapLegacyParameters: params => {
    if (typeof params.content === 'string') {
      return {config: {content: params.content}};
    }
    return undefined;
  },
});
