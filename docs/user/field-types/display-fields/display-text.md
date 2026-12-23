# Display text

_How to add and configure a Display text widget in the {{Notebook}} Editor._

---

## What This Widget Does

A Display text widget shows formatted instructional content within a
form. It is read-only: collectors see the content but cannot edit it or
enter data. Use it for section headings, methodological instructions,
safety warnings, procedural guidance, or any static text that helps
orient collectors within the form.

Display text replaces the former RichText field. Existing notebooks
that still contain RichText fields are migrated automatically.

## Adding the Widget

To add this widget, open the
[ADD A FIELD dialog](../shared-settings/adding-a-field.md), navigate to the
**DISPLAY** tab, and click the **Display text** card. Then click the
**ADD FIELD** button in the lower right.

> **Note:** The DISPLAY tab may not be visible in the tab bar
> initially — click the **›** arrow button on the right side of the tab
> bar to scroll until it appears.

```{screenshot} field-types-design/display-text-01-add-field.png
:alt: Adding Display text — the DISPLAY tab in the ADD A FIELD dialog
:align: right
:width: 100%
```

## Configuring the Widget

Click the widget's **grey header bar** to expand it and see its settings.
For an overview of the settings shared by all fields — including Field Heading,
Helper Text, Export Title, and the field toolbar — see
[Field Identity](../shared-settings/field-identity.md) and
[Field Toolbar](../shared-settings/field-toolbar.md).

Give the widget a meaningful Field Heading if you want a title, review
the auto-populated Export Title, and add any desired Helper Text.
Display text does not store a response, so it is omitted from CSV and
GIS export unless annotations or uncertainty notes were enabled.

```{screenshot} field-types-design/display-text-02-configured.png
:alt: Display text configuration in the {{Notebook}} Editor
:align: right
:width: 100%
```

### Display text-Specific Settings

| Setting            | What It Does                                                                                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content editor** | A Markdown editor where you write the content that will be displayed in the form. Supports both a visual WYSIWYG mode and a source Markdown mode — toggle between them as needed. |
| **Frame**          | Width, alignment, height, outline or fill, whether the title is shown, and whether the widget appears in the record view.                                                          |

The editor supports standard Markdown formatting: **bold**, _italic_,
headings, lists, and links. You can also insert images as Base64-encoded
data through the editor's image upload feature.

> **Note:** Tables created in the editor will appear correctly in the
> {{Notebook}} Editor but are stripped at runtime and will not display in the
> data collection app.

### Shared Field Options

Configure any of the shared field options as needed.

For settings shared across all field types — including Conditions — see
[Field Options](../shared-settings/field-options.md). Display text cannot
be marked required, because it does not collect a value.

## Tips

- **Place Display text widgets at the top of sections** to orient
  collectors before they begin entering data. Example: "Record all
  visible features in this trench section. Photograph before
  excavation."
- **Keep text concise** — field workers are typically reading in
  bright sunlight on a small screen. Short, imperative sentences
  work best. Avoid lengthy paragraphs.
- **Use Conditions to show context-sensitive guidance** — for example,
  display a safety warning only when a "Hazardous site" option is
  selected elsewhere in the form. This keeps the form clean for
  routine entries while providing critical information when needed.
