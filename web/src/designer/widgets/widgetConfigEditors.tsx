// SPDX-License-Identifier: Apache-2.0

/**
 * Optional custom settings editors for widgets whose config cannot be
 * generated from {@link WidgetSetting} descriptors (for example a markdown
 * editor). Keyed by `namespace::name`.
 */

import {FormHelperText, Grid} from '@mui/material';
import {MDXEditorMethods} from '@mdxeditor/editor';
import {useRef, type ReactElement} from 'react';
import {config} from '@/constants';
import {MdxEditor} from '../components/mdx-editor';

export type WidgetConfigEditorProps = {
  config: Record<string, unknown>;
  onChange: (config: Record<string, unknown>) => void;
};

export type WidgetConfigEditor = (
  props: WidgetConfigEditorProps
) => ReactElement;

const DisplayTextConfigEditor = ({
  config: widgetConfig,
  onChange,
}: WidgetConfigEditorProps) => {
  const ref = useRef<MDXEditorMethods>(null);
  const content =
    typeof widgetConfig.content === 'string' ? widgetConfig.content : '';

  return (
    <Grid container size={{xs: 12, sm: 8}} sx={{m: 'auto'}}>
      <Grid size={12}>
        <MdxEditor
          initialMarkdown={content}
          editorRef={ref}
          handleChange={() =>
            onChange({
              ...widgetConfig,
              content: ref.current?.getMarkdown() ?? content,
            })
          }
        />
        <FormHelperText>
          {`Use this editor to add rich text to your ${config.notebookName}.`}
        </FormHelperText>
      </Grid>
    </Grid>
  );
};

/** Custom settings editors keyed by `namespace::name`. */
export const widgetConfigEditors: Record<string, WidgetConfigEditor> = {
  'faims-widget::DisplayText': DisplayTextConfigEditor,
};
