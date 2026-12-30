# Accuracy and the Habous method

This document explains what the library computes, where the numbers come
from, and how to report a discrepancy so it can actually be investigated.
It does **not** claim official certification, and it does not ship an
official dataset: no official Habous timetable data is bundled with this
repository today.

## Method implemented

Morocco's Ministry of Habous and Islamic Affairs convention, as used by
the reference watch app this library was extracted from:

| Prayer   | Rule                                             | Margin |
|----------|--------------------------------------------------|--------|
| Fajr     | Sun 19° below the horizon                        | 0 min  |
| Chourouk | Sunrise (sun 0.833° below the horizon)           | 0 min  |
| Dhuhr    | Solar noon                                       | +5 min |
| Asr      | Maliki school, shadow factor 1                   | +1 min |
| Maghrib  | Sunset (sun 0.833° below the horizon)            | +4 min |
| Isha     | Sun 17° below the horizon                        | 0 min  |

Margins are precaution margins applied after rounding to the minute.
Solar position uses a compact astronomical approximation (mean longitude,
anomaly, ecliptic longitude, obliquity, right ascension, declination,
equation of time), computed locally with no network access.

## Known limits

- **About 1–2 minutes** versus the official mosque timetable is normal.
  City-centre coordinates, rounding, and local mosque practice all
  contribute. A few kilometres of coordinate offset change the result by
  less than one minute, so the city centre is not the main error source.
- **Hijri date is arithmetic** (tabular calendar): within about ±1 day of
  the official announcement.
- **Ramadan clock change is approximated.** Morocco is UTC+1 and moves to
  UTC+0 during Ramadan; `moroccoUtcOffset()` approximates the switch from
  the arithmetic Hijri month, which can differ by a day or two from the
  officially announced dates. Pass an explicit `utcOffset` around Ramadan
  when exact control matters.
- Latitudes beyond ±66° return `null` (not relevant inside Morocco).

Always confirm with your local mosque. The `adjustMinutes` option exists
so an app can align itself with a specific mosque's posted timetable.

## Reporting a discrepancy

A useful accuracy report contains everything needed to reproduce it:

1. **City** (one of the 86 supported cities, or coordinates).
2. **Date** in `YYYY-MM-DD` format.
3. **Prayer** concerned and the value this library returns.
4. **Official value** you compared against, with its source: a photo or
   link to the mosque/Habous timetable, the mosque or city it applies to,
   and the date that timetable covers.
5. Whether the difference is stable over several days or a one-day jump
   (one-day jumps around Ramadan usually point at the clock change, not
   at the solar calculation).

Reports with a citable official source are the ones that can lead to a
parameter change. Reports without a source are still welcome as questions,
but a margin or angle will not be changed on the basis of an unsourced
value: changing a religious timetable parameter needs evidence that other
maintainers and users can verify.

## Toward a comparison dataset

A sourced comparison dataset (city × date × official value × source) is
on the roadmap. Contributions must cite the official timetable they came
from; scraped or copied values without a verifiable source will not be
merged. See the corresponding GitHub issue for the current status.
