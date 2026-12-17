# SPDX-License-Identifier: MIT OR Apache-2.0
"""Excel serial numbers and ISO 8601 texts to Python dates and back, as openpyxl.utils.datetime."""

from __future__ import annotations

import datetime as dt
import re
from datetime import date as _date
from datetime import datetime as _datetime
from datetime import time as _time
from datetime import timedelta as _timedelta

__all__ = [
    "CALENDAR_MAC_1904", "CALENDAR_WINDOWS_1900", "ISO_FORMAT", "MAC_EPOCH", "SECS_PER_DAY", "WINDOWS_EPOCH",
    "days_to_time", "from_ISO8601", "from_excel", "time_to_days", "timedelta_to_days", "to_ISO8601", "to_excel",
]  # fmt: skip

MAC_EPOCH = dt.datetime(1904, 1, 1)  # noqa: DTZ001 - Excel's dates have no time zone
WINDOWS_EPOCH = dt.datetime(1899, 12, 30)  # noqa: DTZ001 - Excel's dates have no time zone
CALENDAR_WINDOWS_1900 = WINDOWS_EPOCH
CALENDAR_MAC_1904 = MAC_EPOCH
SECS_PER_DAY = 86400
ISO_FORMAT = "%Y-%m-%dT%H:%M:%SZ"
ISO_REGEX = re.compile(
    r"""
(?P<date>(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2}))?T?
(?P<time>(?P<hour>\d{2}):(?P<minute>\d{2})(:(?P<second>\d{2})(?P<microsecond>\.\d{1,3})?)?)?Z?""",
    re.VERBOSE,
)
ISO_DURATION = re.compile(r"PT((?P<hours>\d+)H)?((?P<minutes>\d+)M)?((?P<seconds>\d+(\.\d{1,3})?)S)?")

#: What Excel's serial numbers stand for.
Moment = dt.datetime | dt.date | dt.time | dt.timedelta


def to_ISO8601(dt: _date | _time) -> str:
    """ISO 8601 text of a date, time or datetime; milliseconds where there are any."""
    if isinstance(dt, (_datetime, _time)) and dt.microsecond:
        return dt.isoformat(timespec="milliseconds")
    return dt.isoformat()


def _number(groups: dict[str, str | None], key: str) -> int:
    text = groups[key]
    return int(text) if text else 0


def from_ISO8601(formatted_string: str | None) -> Moment | None:
    """A date, time, datetime or (`PT1H30M`) duration from ISO 8601 text."""
    if not formatted_string:
        return None
    m = ISO_REGEX.match(formatted_string)
    if m and any(m.groups()):
        g: dict[str, str | None] = m.groupdict()
        fraction = g["microsecond"]
        micro = int(float(fraction) * 1_000_000) if fraction else 0
        if not g["date"]:
            return dt.time(_number(g, "hour"), _number(g, "minute"), _number(g, "second"), micro)
        if not g["time"]:
            return dt.date(_number(g, "year"), _number(g, "month"), _number(g, "day"))
        return dt.datetime(  # noqa: DTZ001 - Excel's dates have no time zone
            _number(g, "year"), _number(g, "month"), _number(g, "day"),
            _number(g, "hour"), _number(g, "minute"), _number(g, "second"), micro,
        )  # fmt: skip
    d = ISO_DURATION.match(formatted_string)
    if d and any(d.groups()):
        parts: dict[str, str | None] = d.groupdict()
        return dt.timedelta(**{k: float(v) for k, v in parts.items() if v})
    raise ValueError(f"Invalid datetime value {formatted_string}")


def time_to_days(value: dt.time | dt.datetime) -> float:
    """The fraction of a day a time of day is."""
    return (value.hour * 3600 + value.minute * 60 + value.second + value.microsecond / 10**6) / SECS_PER_DAY


def timedelta_to_days(value: dt.timedelta) -> float:
    """A duration in days."""
    return value.total_seconds() / SECS_PER_DAY


def days_to_time(value: dt.timedelta) -> dt.time:
    """The time of day a duration below a day reaches."""
    minutes, seconds = divmod(value.seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return dt.time(hours, minutes, seconds, value.microseconds)


def to_excel(dt: Moment, epoch: _datetime = WINDOWS_EPOCH) -> float:
    """The serial number of a date, datetime, time or timedelta.

    In the 1900 system the days before 1 March 1900 count one less (Excel's non-existent
    29 February 1900).
    """
    if isinstance(dt, _time):
        return time_to_days(dt)
    if isinstance(dt, _timedelta):
        return timedelta_to_days(dt)
    moment = dt if isinstance(dt, _datetime) else _datetime.combine(dt, _time())
    days = (moment - epoch).days
    if 0 < days <= 60 and epoch == WINDOWS_EPOCH:
        days -= 1
    return days + time_to_days(moment)


def from_excel(
    value: float | int | None,  # noqa: PYI041 - beartype takes no int for float
    epoch: dt.datetime = WINDOWS_EPOCH,
    timedelta: bool = False,
) -> dt.datetime | dt.time | dt.timedelta | None:
    """The date (or, below 1, the time; with `timedelta` the duration) of a serial number, to the millisecond."""
    if value is None:
        return None
    if timedelta:
        td = dt.timedelta(days=value)
        if td.microseconds:
            td = dt.timedelta(seconds=td.total_seconds() // 1, microseconds=round(td.microseconds, -3))
        return td
    day, fraction = divmod(value, 1)
    diff = dt.timedelta(milliseconds=round(fraction * SECS_PER_DAY * 1000))
    if 0 <= value < 1 and diff.days == 0:
        return days_to_time(diff)
    if 0 < value < 60 and epoch == WINDOWS_EPOCH:
        day += 1
    return epoch + dt.timedelta(days=day) + diff
