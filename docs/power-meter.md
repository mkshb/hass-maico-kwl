# Power meter

[README](../README.md) | [Documentation overview](../README.md#documentation)

A meter that measures the power draw of the unit, e.g. a smart plug or a sub-meter on the unit's
circuit, adds what the registers alone cannot tell: how efficiently the fans move the air, how
much heat the unit recovers per kWh of electricity, and whether a PTC heater really heats. Pick the meter's
sensors under **Configure** on the integration (see [Options](configuration.md#options)):

- **Power meter of the unit**: a power sensor (W, kW). Needed for the specific fan power, the COP
  and the PTC heater check.
- **Energy meter of the unit**: an energy sensor (kWh, Wh) of the same meter. Optional: without
  it, the power is added up over time.

The meter must measure **this unit only**. A PTC heater or ZP1 reheating register on the same
circuit is fine: while one of them may be on, the values below that would include its power
pause, and its energy is counted separately. Another load on the circuit makes the values wrong.

![Card with a power meter](images/card-meter-light.png)

## Entities

The entities are only created while a meter sensor is set, and only when the unit has the
registers they need.

| Entity | Needs | What it shows |
|---|---|---|
| *Specific fan power* (Wh/m³, diagnostic) | Power | Electricity per cubic metre of air: power / mean of supply (653) and exhaust airflow (654). The meter measures both fans, so the mean of both airflows counts. Unknown while a heater may be on and below 20 m³/h. |
| *Coefficient of performance* | Power | Recovered heat per watt of electricity: *Heat recovery power* / power. Unknown while a heater may be on, while the heat recovery energy would not count (summer bypass open, less than 5 K between extract and intake air, see [Heat recovery energy](calculated-values.md#heat-recovery-energy)) and below 5 W. |
| *Ventilation energy*, *Heating energy* (kWh) | Power or energy | The energy the unit drew, split by whether a heater may have been on. Totals that only increase, for the energy dashboard. See [Energy split](#energy-split). |
| *Annual performance factor* | Power or energy | Recovered heat per kWh of ventilation energy in the running calendar year. See [Annual performance factor](#annual-performance-factor). |
| *PTC heater without power* (problem) | Power, PTC heater | On while the PTC heater has been on for 5 minutes, but the meter sees no more than 300 W. See [PTC heater check](#ptc-heater-check). |

*Specific fan power* and *Coefficient of performance* carry a `heating` attribute (true while a
heater may be on), the specific fan power also the meter's power sensor as `power_entity`.

## When a heater counts as on

A heater may be on while the *PTC heater active* (803) or the ZP1 reheating relay (805) is on, or
while the meter shows more than **300 W**, more than the fans of a residential unit draw. The
last rule catches a heater that has no register or whose accessory is not selected. As for the
heat recovery energy, a register that is in use but missing from a poll counts as on, and one
that is not in use is ignored.

## Energy split

- **With an energy sensor**, every new reading adds the difference to the last one. A reading
  that goes down (a reset or replaced meter) or that would mean more than 10 kW on average adds
  nothing; an unavailable reading is bridged by the next one.
- **Without an energy sensor**, the power is held from one reading or poll to the next and added
  up. A gap of more than 10 minutes, or two scan intervals if that is longer, is not counted.

The energy of an interval counts as *Heating energy* if a heater may have been on at any time in
it, otherwise as *Ventilation energy*. The totals are stored by the integration, kept across
restarts and option changes, and deleted with the integration entry. Energy drawn while Home
Assistant was not running is not counted.

## Annual performance factor

The heat recovered in the running calendar year (counted by the same rules as *Heat recovery
energy*) divided by the ventilation energy of the same year. The heating energy is left out, so
the factor rates the heat recovery against the fans. It starts again on 1 January (local time);
in the first year it covers the time since the meter was set up. It is unknown until there is
some ventilation energy. The attributes give the `year`, the two totals, `recovered_energy`
and `ventilation_energy`, and `today`, the same factor for today (local time).

`today` counts both over the same intervals. The daily statistics of *Heat recovery energy* and
*Ventilation energy* would not give it on a day the meter was set up or had a gap: the heat
recovery energy counts on without the meter. The [dashboard card](dashboard-card.md) shows
`today` below the factor. Like *Heat recovery energy*, the factor is an estimate.

## PTC heater check

The unit reports when its PTC heater is on, but not whether it heats. While *PTC heater active*
has been on for 5 minutes and the meter still shows no more than 300 W, *PTC heater without
power* turns on: the heater is broken, not connected, or not fitted at all. It is unknown while
the meter gives no power, and only created when the unit has the PTC heater register and a power
sensor is set.
