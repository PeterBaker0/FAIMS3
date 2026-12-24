# Compass

_How to add and configure a Compass widget in the {{Notebook}} Editor._

---

## What This Widget Does

A Compass widget shows the device's live orientation. It uses the same
dial and readout as the [Take bearing](../location-fields/take-bearing.md)
field, but it does not capture a value. Use it when collectors need a
continuous heading while they fill in the rest of the form.

The widget is read-only. It pauses the compass sensors when it is
scrolled off screen or the app is in the background.

## Adding the Widget

To add this widget, open the
[ADD A FIELD dialog](../shared-settings/adding-a-field.md), navigate to the
**DISPLAY** tab, and click the **Compass** card.

```{screenshot} field-types-design/compass-01-add-field.png
:alt: Adding a Compass widget from the DISPLAY tab
:align: right
:width: 100%
```

## Configuring the Widget

| Setting             | What It Does                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dial size**       | Small, medium, or large dial.                                                                                                                      |
| **Show readout**    | Shows the numeric heading and cardinal direction.                                                                                                  |
| **Precision**       | Decimal places (`0`–`3`) on the readout.                                                                                                           |
| **North reference** | Sensor north, or true north when a recent location is available. Without a location the reading stays magnetic and is labelled **Magnetic North**. |
| **Frame**           | Width, alignment, height, chrome, title, and whether the widget appears in the record view. Compass is hidden in the record view by default.       |

```{screenshot} field-types-design/compass-02-configured.png
:alt: Compass widget settings and designer preview
:align: right
:width: 100%
```

iOS Safari needs a tap before it allows compass access. If the widget
asks you to enable the compass, tap that button.

Compass widgets do not appear in CSV or GIS export.
