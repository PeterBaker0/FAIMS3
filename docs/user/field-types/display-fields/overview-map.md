# Overview map

_How to add and configure an Overview map widget in the {{Notebook}} Editor._

---

## What This Widget Does

An Overview map widget embeds a map in the form. It can show this
record's captured locations, other records the current user is allowed
to see, notebook map layers, and the device location. It does not
capture geometry; use [Take point](../location-fields/take-gps-point.md)
or the [Map field](../location-fields/map-input.md) for that.

The widget is read-only. Tapping a record on the map does not open it.

## Adding the Widget

To add this widget, open the
[ADD A FIELD dialog](../shared-settings/adding-a-field.md), navigate to the
**DISPLAY** tab, and click the **Overview map** card.

```{screenshot} field-types-design/overview-map-01-add-field.png
:alt: Adding an Overview map widget from the DISPLAY tab
:align: right
:width: 100%
```

## Configuring the Widget

| Setting                  | What It Does                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Base map**             | Streets, satellite, or the device-wide map preference. Streets and satellite do not change the user's saved map preference. Satellite keeps streets visible underneath so the map is not blank offline. |
| **Show notebook layers** | Draws downloaded notebook overlays.                                                                                                                                                                     |
| **Show this record**     | Plots GIS values from the current form as they are captured.                                                                                                                                            |
| **Other records**        | None, all forms, or selected forms. Reading other records can be slow on large notebooks. Records the current user cannot see are omitted.                                                              |
| **Show device location** | Shows the live GPS marker. Sensors pause while the widget is off screen.                                                                                                                                |
| **Interaction**          | Frozen, interactive only in fullscreen, or always interactive. Fullscreen-only keeps form scrolling from being caught by the map.                                                                       |
| **Allow fullscreen**     | Shows the fullscreen button. If fullscreen is off, fullscreen-only interaction behaves as frozen.                                                                                                       |
| **Show layers control**  | Shows the layers panel. Off by default.                                                                                                                                                                 |
| **Initial view**         | Fit plotted content, or centre on the device location.                                                                                                                                                  |
| **Zoom**                 | Initial zoom from 1 to 20.                                                                                                                                                                              |
| **Frame**                | Height defaults to medium. Auto height is not offered for this widget.                                                                                                                                  |

```{screenshot} field-types-design/overview-map-02-configured.png
:alt: Overview map widget settings and designer preview
:align: right
:width: 100%
```

In the designer preview the base map still appears, along with any
geometry entered in the preview. Other records are not loaded there.
