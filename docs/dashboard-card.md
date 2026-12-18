# Dashboard card

[README](../README.md) | [Documentation overview](../README.md#documentation)

The integration brings its own dashboard card. It is loaded automatically once the integration is
set up, so there is nothing to download and no dashboard resource to add.

<table>
  <tr>
    <td><img src="images/card-light.png" alt="Maico KWL card, light theme" width="380"></td>
    <td><img src="images/card-dark.png" alt="Maico KWL card, dark theme" width="380"></td>
  </tr>
</table>

With a [power meter](power-meter.md) of the unit, the card shows its values as well:

<table>
  <tr>
    <td><img src="images/card-meter-light.png" alt="Maico KWL card with a power meter, light theme" width="380"></td>
    <td><img src="images/card-meter-dark.png" alt="Maico KWL card with a power meter, dark theme" width="380"></td>
  </tr>
</table>

*The screenshots are rendered by the card's automated test with example values.*

## Adding the card

Edit a dashboard, choose **Add card** and search for **Maico KWL**. The card picks the unit on its
own; with more than one unit, choose it in the card editor. In YAML:

```yaml
type: custom:maico-kwl-card
device_id: 0123456789abcdef0123456789abcdef  # optional, the first unit if left out
```

After an update of the integration, reload the dashboard in the browser once, so the browser loads
the new card.

## Options

All options are in the card editor as well. Without them the card shows everything.

| Option | What it does |
|---|---|
| `device_id` | The unit, the first one if left out. |
| `hide_controls` | Controls to leave out: `mode`, `boost`, `season`, `level`. Without the mode select, the remaining buttons share the row. |
| `hide_levels` | Levels to leave out of the level bar: `off`, `humidity_protection`, `reduced`, `nominal`, `intensive`. If the unit runs a hidden level, no segment is lit and the hint below the bar names the level. |
| `hide_modes` | Operating modes to leave out of the mode select: `off`, `manual`, `auto_time`, `auto_sensor`, `eco_supply_air`, `eco_exhaust_air`. If the unit runs a hidden mode, for example after a change at the control panel, the select still shows it, but it cannot be picked. |
| `disable_more_info` | `true`: tapping a value opens no entity dialog. The diagram, tiles, energy, filters and the season only show their values; the controls still work. |

A wall display that offers nothing but boost, as a wide button:

<img src="images/card-wall-light.png" alt="Maico KWL card with boost as the only control" width="380">

```yaml
type: custom:maico-kwl-card
hide_controls: [mode, season, level]
disable_more_info: true
```

A level bar without *Off* and *Humidity*, and a mode select without *Manual* and *Off*:

```yaml
type: custom:maico-kwl-card
hide_levels: [off, humidity_protection]
hide_modes: [off, manual]
```

These options only change what the card shows; they are not a permission. Anyone who opens the
unit's entities elsewhere in Home Assistant can still change everything. To lock a display for
good, sign it in as a Home Assistant user that has no access to the rest.

## What it shows

- **Airflow diagram**: outdoor air to supply air on top, extract air to exhaust air below, the heat
  exchanger with the heat recovery efficiency in between. The colour of the air follows its
  temperature (blue when cold, grey around room temperature, orange to red when hot), so the heat
  exchange is visible at a glance. With the summer bypass open, the outdoor air takes the arc over
  the exchanger. Fans show their speed and airflow, a PTC heater lights up while it heats. A soft
  sheen moves along the ducts while the fans run; nothing moves with *reduce motion* turned on.
- **Room values**: room temperature, humidity, air quality and heat recovery power. Values that the
  integration feeds to the unit over the bus carry a **BUS** badge and name their source entity;
  the badge turns orange when no value has been written for 10 minutes (see
  [Bus inputs](bus-inputs.md)). The room temperature shows the bus value only while *Room
  temperature source* is "Bus". Air quality shows the highest CO2 sensor, without one the highest
  VOC sensor, without one the bus value. It gets a coloured dot (up to 800 ppm good, up to
  1400 ppm moderate, above poor); the same limits apply to a VOC value.
- **Power meter** (only with a [power meter](power-meter.md)): the COP next to the heat recovery
  power, a *Power* tile with the meter's power and the specific fan power, and the *Annual
  performance factor* with today's factor below it. While a heater may be on, the *Power* tile
  says in orange that the specific fan power and the COP pause. *Energy today* compares the heat
  recovered today with the electricity of the ventilation, and of a heater if one ran, as bars on
  one scale, with today's factor.
- **Controls**: operating mode, boost, season and, below them, the ventilation level. The level bar
  shows the level that runs. In *Auto sensor* a tap sets the level for the *Ventilation level
  duration* (30 minutes, for example), then the unit picks the level from its sensors again; the
  hint below the bar says so. In *Auto time*, where the unit picks the level itself, and while it
  runs another one (off, boost), the bar is locked. The off level is locked while *Disable off
  level* is on.
  A change of mode, boost or level shows at once and pulses until the unit reports it, which can
  take a few seconds; after 35 seconds, or when sending fails, the card shows the reported value
  again. A tap on the season opens its entity to switch between summer and winter.
- **Filters**: remaining days of every fitted filter and the date of the next change.
- **Notices and faults**: a chip in the header while the unit reports any, with the messages by
  name when tapped. The bypass notice is left out, the diagram already shows it.

Parts the unit does not have (accessories, sensors) are simply left out. Without a summer bypass
entity, or while its state is unknown, the diagram draws no bypass. Tapping a value opens its
entity, for bus values the source entity, unless `disable_more_info` is set. On narrow screens the
level bar switches to icons.

## Problems with the card

See [Troubleshooting](troubleshooting.md#the-dashboard-card-is-missing-or-shows-custom-element-doesnt-exist)
if the card is missing or shows "Custom element doesn't exist".
