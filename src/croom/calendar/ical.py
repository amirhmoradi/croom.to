"""
The part of iCalendar (RFC 5545) a room reads and writes, with the standard library only (spec 2026-12-07 CalDAV, section 3.6).

Read: unfolded content lines, parameters (quoted or not), escaped text, nested components, dates and times (UTC, floating, with a
TZID that is an IANA name, ends with one, or is the calendar's own VTIMEZONE), durations, and the recurrence a room meets (section
3.4: FREQ DAILY to YEARLY with INTERVAL, COUNT, UNTIL, BYDAY, BYMONTHDAY, BYMONTH; EXDATE, RDATE, overridden occurrences). A rule with
any other part is not guessed at: the series gives its first occurrence and its overridden ones, and says which part it did not know.

Written: the room's own booking, and a calendar read here with a property changed (End now), line for line as it came except the
lines changed.

Nothing here logs: the caller says what failed, without an event's text.
"""

import calendar as monthdays
import re
from dataclasses import dataclass, field
from datetime import date, datetime, time, timedelta, timezone, tzinfo
from typing import Dict, Iterable, List, Optional, Sequence, Tuple, Union
from zoneinfo import ZoneInfo, available_timezones

Moment = Union[date, datetime]

# The parts of a rule the room expands; any other is not guessed at (spec section 3.4)
KNOWN_PARTS = {"FREQ", "INTERVAL", "COUNT", "UNTIL", "BYDAY", "BYMONTHDAY", "BYMONTH", "WKST"}
FREQUENCIES = ("DAILY", "WEEKLY", "MONTHLY", "YEARLY")
WEEKDAYS = ("MO", "TU", "WE", "TH", "FR", "SA", "SU")
MAX_PERIODS = 5000          # how many days, weeks, months or years a rule is followed before it is given up on
MAX_OCCURRENCES = 1000      # occurrences of one series in one window
MAX_TEXT = 2 * 1024 * 1024  # a calendar resource larger than this is not read
LINE_FOLD = 75              # octets per written line (RFC 5545, section 3.1)


class ICalError(ValueError):
    """Text that is not iCalendar the room can read: the words name what, never the text itself."""


@dataclass
class Property:
    """One content line: its name in capitals, its parameters (names in capitals, values unquoted), its value as written (escaped)."""
    name: str
    params: Dict[str, str]
    value: str

    def text(self) -> str:
        """The value as text, unescaped (SUMMARY, DESCRIPTION, LOCATION)."""
        return unescape(self.value)


@dataclass
class Component:
    name: str
    properties: List[Property] = field(default_factory=list)
    components: List["Component"] = field(default_factory=list)

    def get(self, name: str) -> Optional[Property]:
        return next((p for p in self.properties if p.name == name), None)

    def all(self, name: str) -> List[Property]:
        return [p for p in self.properties if p.name == name]

    def text(self, name: str) -> str:
        prop = self.get(name)
        return prop.text() if prop is not None else ""

    def set(self, name: str, value: str, params: Optional[Dict[str, str]] = None) -> None:
        """Put one property in place of every one of that name (the first's place, or the end)."""
        new = Property(name, dict(params or {}), value)
        for i, prop in enumerate(self.properties):
            if prop.name == name:
                self.properties[i] = new
                self.properties = [p for j, p in enumerate(self.properties) if j <= i or p.name != name]
                return
        self.properties.append(new)

    def remove(self, name: str) -> None:
        self.properties = [p for p in self.properties if p.name != name]

    def walk(self, name: str) -> Iterable["Component"]:
        for child in self.components:
            if child.name == name:
                yield child
            yield from child.walk(name)


# -- text


def unescape(value: str) -> str:
    """RFC 5545 TEXT: \\n and \\N a new line, \\, \\; \\\\ themselves."""
    return re.sub(r"\\([nN,;\\])", lambda m: "\n" if m.group(1) in "nN" else m.group(1), value)


def escape(text: str) -> str:
    return text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\r\n", "\n").replace("\n", "\\n")


def unfold(text: str) -> List[str]:
    lines: List[str] = []
    for raw in re.split(r"\r\n|\n|\r", text):
        if raw[:1] in (" ", "\t") and lines:
            lines[-1] += raw[1:]
        elif raw.strip():
            lines.append(raw)
    return lines


def parse_line(line: str) -> Property:
    """A content line as name, parameters and value. A colon or a semicolon inside a quoted parameter value is the value's."""
    i, n = 0, len(line)
    while i < n and line[i] not in ";:":
        i += 1
    name = line[:i].strip().upper()
    if not name or i >= n:
        raise ICalError("a line with no name or no value")
    params: Dict[str, str] = {}
    while line[i] == ";":
        i += 1
        start = i
        while i < n and line[i] not in "=;:":
            i += 1
        key = line[start:i].strip().upper()
        value = ""
        if i < n and line[i] == "=":
            i += 1
            parts = []
            while i < n and line[i] not in ";:":
                if line[i] == '"':
                    end = line.find('"', i + 1)
                    if end < 0:
                        raise ICalError("a parameter's quotes do not close")
                    parts.append(line[i + 1:end])
                    i = end + 1
                else:
                    start = i
                    while i < n and line[i] not in ';:"':
                        i += 1
                    parts.append(line[start:i])
            value = "".join(parts)
        if i >= n:
            raise ICalError("a line with no value")
        if key:
            params[key] = value
    return Property(name, params, line[i + 1:])


def parse(text: str) -> List[Component]:
    """The components of an iCalendar text (usually one VCALENDAR). ICalError when it is not one."""
    if len(text) > MAX_TEXT:
        raise ICalError("a calendar resource too large to read")
    roots: List[Component] = []
    stack: List[Component] = []
    for line in unfold(text):
        prop = parse_line(line)
        if prop.name == "BEGIN":
            component = Component(prop.value.strip().upper())
            (stack[-1].components if stack else roots).append(component)
            stack.append(component)
            if len(stack) > 10:
                raise ICalError("components nested too deep")
        elif prop.name == "END":
            if not stack or stack[-1].name != prop.value.strip().upper():
                raise ICalError("a component that does not end where it should")
            stack.pop()
        elif stack:
            stack[-1].properties.append(prop)
        else:
            raise ICalError("a property outside any component")
    if stack:
        raise ICalError("a component that does not end")
    if not roots:
        raise ICalError("no calendar")
    return roots


def _param_text(value: str) -> str:
    return f'"{value}"' if re.search(r'[;:,]', value) else value


def _fold(line: str) -> str:
    """A line cut every 75 octets (never inside a character), the rest led by a space."""
    out, current, size = [], "", 0
    for ch in line:
        width = len(ch.encode("utf-8"))
        if size + width > LINE_FOLD:
            out.append(current)
            current, size = " ", 1
        current += ch
        size += width
    out.append(current)
    return "\r\n".join(out)


def serialize(component: Component) -> str:
    lines = [f"BEGIN:{component.name}"]
    for prop in component.properties:
        params = "".join(f";{key}={_param_text(value)}" for key, value in prop.params.items())
        lines.append(f"{prop.name}{params}:{prop.value}")
    text = "\r\n".join(_fold(line) for line in lines) + "\r\n"
    for child in component.components:
        text += serialize(child)
    return text + f"END:{component.name}\r\n"


# -- dates, times and zones


def utc_text(moment: datetime) -> str:
    return moment.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def local_zone() -> tzinfo:
    return datetime.now().astimezone().tzinfo


def _iana(name: str) -> Optional[tzinfo]:
    name = name.strip().strip('"')
    if not name:
        return None
    if name.upper() in ("UTC", "Z", "GMT", "ETC/UTC"):
        return timezone.utc
    known = _zone_names()
    if name in known:
        return ZoneInfo(name)
    # A longer name that ends with an IANA one (/mozilla.org/20050126_1/Europe/Paris, /freeassociation.sourceforge.net/Europe/Paris)
    parts = name.strip("/").split("/")
    for i in range(1, len(parts)):
        tail = "/".join(parts[i:])
        if tail in known:
            return ZoneInfo(tail)
    return None


_ZONES: Optional[set] = None


def _zone_names() -> set:
    global _ZONES
    if _ZONES is None:
        _ZONES = set(available_timezones())
    return _ZONES


def _offset(text: str) -> timedelta:
    match = re.fullmatch(r"([+-])(\d\d)(\d\d)(\d\d)?", text.strip())
    if not match:
        raise ICalError("a time zone offset that is not +HHMM")
    sign = -1 if match.group(1) == "-" else 1
    return sign * timedelta(hours=int(match.group(2)), minutes=int(match.group(3)), seconds=int(match.group(4) or 0))


class RuleZone(tzinfo):
    """A zone from a calendar's own VTIMEZONE: its STANDARD and DAYLIGHT observances, each a start, the offset it moves to, and a
    yearly rule or a list of dates for when it starts again."""

    def __init__(self, tzid: str, component: Component):
        self.tzid = tzid
        self._observances: List[Tuple[datetime, timedelta, timedelta, Optional[str], List[datetime], str]] = []
        for obs in component.components:
            if obs.name not in ("STANDARD", "DAYLIGHT"):
                continue
            start = obs.get("DTSTART")
            to, frm = obs.get("TZOFFSETTO"), obs.get("TZOFFSETFROM")
            if start is None or to is None:
                raise ICalError("a VTIMEZONE observance without DTSTART or TZOFFSETTO")
            onset = _naive(start.value)
            offset_to = _offset(to.value)
            offset_from = _offset(frm.value) if frm is not None else offset_to
            rule = obs.get("RRULE")
            if rule is not None and parse_rule(rule.value).unknown:
                raise ICalError(f"the time zone {tzid[:60]!r} has a rule for its changes of the clocks that the room cannot read")
            rdates = [_naive(v) for p in obs.all("RDATE") for v in p.value.split(",") if v.strip()]
            self._observances.append((onset, offset_from, offset_to, rule.value if rule else None, rdates, obs.text("TZNAME")))
        if not self._observances:
            raise ICalError("a VTIMEZONE with no STANDARD or DAYLIGHT")
        self._cache: Dict[int, List[Tuple[datetime, timedelta, str]]] = {}

    def _transitions(self, year: int) -> List[Tuple[datetime, timedelta, str]]:
        """Each moment the zone's offset changes from the year before to the year after, as a wall time (in the offset before it),
        with the offset after it and its name, in order."""
        if year in self._cache:
            return self._cache[year]
        found: List[Tuple[datetime, timedelta, str]] = []
        window = (datetime(year - 1, 1, 1), datetime(year + 2, 1, 1))
        for onset, frm, to, rule, rdates, name in self._observances:
            moments = [onset] + rdates
            if rule:
                parsed = parse_rule(rule)
                # A rule that was retired (a US zone's rule before 2007) ends at its UNTIL: in UTC, put on the wall clock it starts from
                until = None
                if parsed.until:
                    until = _naive(parsed.until) + (frm if parsed.until.endswith("Z") else timedelta(0))
                moments += [m for m in expand_rule(onset, parsed, window[0], window[1], until).moments]
            found += [(m, to, name) for m in moments if m < window[1]]
        found.sort(key=lambda t: t[0])
        self._cache[year] = found
        return found

    def _at(self, wall: datetime) -> Tuple[timedelta, str]:
        transitions = self._transitions(wall.year)
        current = (self._observances[0][1], self._observances[0][5])
        for onset, to, name in transitions:
            if onset <= wall:
                current = (to, name)
            else:
                break
        return current

    def utcoffset(self, dt: Optional[datetime]) -> timedelta:
        return self._at(dt.replace(tzinfo=None))[0] if dt is not None else self._observances[0][2]

    def dst(self, dt: Optional[datetime]) -> timedelta:
        return timedelta(0)

    def tzname(self, dt: Optional[datetime]) -> str:
        return (self._at(dt.replace(tzinfo=None))[1] if dt is not None else "") or self.tzid

    def fromutc(self, dt: datetime) -> datetime:
        wall = dt.replace(tzinfo=None) + self._observances[0][2]
        for _ in range(2):   # the offset at the guessed wall time, then again from where it led
            wall = dt.replace(tzinfo=None) + self._at(wall)[0]
        return wall.replace(tzinfo=self)


class Zones:
    """The zones a calendar names: IANA names, names that end with one, and the calendar's own VTIMEZONEs."""

    def __init__(self, calendars: Sequence[Component]):
        self._own: Dict[str, Component] = {}
        for cal in calendars:
            for zone in cal.walk("VTIMEZONE"):
                tzid = zone.text("TZID").strip()
                if tzid:
                    self._own[tzid] = zone
        self._made: Dict[str, tzinfo] = {}

    def get(self, tzid: str) -> tzinfo:
        tzid = tzid.strip().strip('"')
        if tzid in self._made:
            return self._made[tzid]
        zone = _iana(tzid)
        if zone is None and tzid in self._own:
            zone = RuleZone(tzid, self._own[tzid])
        if zone is None:
            raise ICalError(f"the time zone {tzid[:60]!r} is neither a known zone nor described in the calendar")
        self._made[tzid] = zone
        return zone


def _naive(value: str) -> datetime:
    match = re.fullmatch(r"(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?)?Z?", value.strip())
    if not match:
        raise ICalError("a date or time that is not YYYYMMDD or YYYYMMDDTHHMMSS")
    y, mo, d, h, mi, s = match.groups()
    return datetime(int(y), int(mo), int(d), int(h or 0), int(mi or 0), int(s or 0))


def parse_moment(value: str, params: Dict[str, str], zones: Optional[Zones] = None) -> Moment:
    """A DATE (a date) or a DATE-TIME (an aware datetime: UTC, its TZID's zone, or the device's clock for a floating time)."""
    value = value.strip()
    if params.get("VALUE", "").upper() == "DATE" or re.fullmatch(r"\d{8}", value):
        moment = _naive(value)
        return moment.date()
    moment = _naive(value)
    if value.upper().endswith("Z"):
        return moment.replace(tzinfo=timezone.utc)
    tzid = params.get("TZID")
    if tzid:
        zone = (zones or Zones([])).get(tzid)
        return _localize(moment, zone)
    return _localize(moment, local_zone())


def _localize(wall: datetime, zone: tzinfo) -> datetime:
    """A wall time in a zone, as an aware datetime (zoneinfo's own fold rules for a time skipped or repeated by a change)."""
    if isinstance(zone, RuleZone):
        return wall.replace(tzinfo=zone)
    if zone is timezone.utc or isinstance(zone, ZoneInfo):
        return wall.replace(tzinfo=zone)
    # the device's fixed offset from datetime.now().astimezone(): a time of another season is the device's own clock then
    return wall.astimezone() if zone == local_zone() else wall.replace(tzinfo=zone)


def parse_duration(text: str) -> timedelta:
    match = re.fullmatch(r"([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", text.strip().upper())
    if not match or text.strip().upper() in ("P", "PT", "+P", "-P"):
        raise ICalError("a duration that is not PnDTnHnMnS")
    sign, w, d, h, m, s = match.groups()
    delta = timedelta(weeks=int(w or 0), days=int(d or 0), hours=int(h or 0), minutes=int(m or 0), seconds=int(s or 0))
    return -delta if sign == "-" else delta


# -- recurrence


@dataclass
class Rule:
    freq: str
    interval: int = 1
    count: Optional[int] = None
    until: Optional[str] = None
    byday: List[Tuple[Optional[int], int]] = field(default_factory=list)   # (ordinal or None, weekday 0 = Monday)
    bymonthday: List[int] = field(default_factory=list)
    bymonth: List[int] = field(default_factory=list)
    unknown: List[str] = field(default_factory=list)   # the parts the room does not expand


def parse_rule(text: str) -> Rule:
    parts: Dict[str, str] = {}
    for piece in text.strip().split(";"):
        if "=" in piece:
            key, value = piece.split("=", 1)
            parts[key.strip().upper()] = value.strip().upper()
    freq = parts.get("FREQ", "")
    rule = Rule(freq=freq)
    rule.unknown = sorted(key for key in parts if key not in KNOWN_PARTS)
    if freq not in FREQUENCIES:
        rule.unknown.append(f"FREQ={freq[:20]}")
    if parts.get("WKST", "MO") != "MO":
        rule.unknown.append("WKST")
    try:
        rule.interval = max(1, int(parts.get("INTERVAL", "1")))
        rule.count = int(parts["COUNT"]) if "COUNT" in parts else None
        rule.until = parts.get("UNTIL")
        for item in filter(None, parts.get("BYDAY", "").split(",")):
            match = re.fullmatch(r"([+-]?\d{1,2})?(MO|TU|WE|TH|FR|SA|SU)", item)
            if not match:
                raise ValueError(item)
            rule.byday.append((int(match.group(1)) if match.group(1) else None, WEEKDAYS.index(match.group(2))))
        rule.bymonthday = [int(v) for v in filter(None, parts.get("BYMONTHDAY", "").split(","))]
        rule.bymonth = [int(v) for v in filter(None, parts.get("BYMONTH", "").split(","))]
    except ValueError:
        raise ICalError("a recurrence rule that cannot be read") from None
    if rule.freq in ("DAILY", "WEEKLY") and any(n is not None for n, _ in rule.byday):
        rule.unknown.append("BYDAY with an ordinal in a daily or weekly rule")
    return rule


@dataclass
class Expansion:
    moments: List[datetime]     # wall times, in the order they come
    finished: bool              # the rule ended (COUNT, UNTIL) or the window was passed


def _month_days(year: int, month: int, rule: Rule, dtstart: datetime) -> List[int]:
    last = monthdays.monthrange(year, month)[1]
    days: Optional[set] = None
    if rule.bymonthday:
        days = {d if d > 0 else last + 1 + d for d in rule.bymonthday if 1 <= (d if d > 0 else last + 1 + d) <= last}
    if rule.byday:
        by = set()
        for ordinal, weekday in rule.byday:
            matching = [d for d in range(1, last + 1) if date(year, month, d).weekday() == weekday]
            if ordinal is None:
                by.update(matching)
            elif 1 <= abs(ordinal) <= len(matching):
                by.add(matching[ordinal - 1] if ordinal > 0 else matching[ordinal])
        days = by if days is None else days & by
    if days is None:
        days = {dtstart.day} if dtstart.day <= last else set()
    return sorted(days)


def _year_days(year: int, rule: Rule, dtstart: datetime) -> List[date]:
    """A yearly rule's days: each month of BYMONTH (every month with BYMONTHDAY, else DTSTART's) as a monthly rule would give them;
    BYDAY with no BYMONTH and no BYMONTHDAY counts the weekday through the year."""
    if rule.byday and not rule.bymonth and not rule.bymonthday:
        found = set()
        all_days = [date(year, 1, 1) + timedelta(days=i) for i in range(366 if monthdays.isleap(year) else 365)]
        for ordinal, weekday in rule.byday:
            matching = [d for d in all_days if d.weekday() == weekday]
            if ordinal is None:
                found.update(matching)
            elif 1 <= abs(ordinal) <= len(matching):
                found.add(matching[ordinal - 1] if ordinal > 0 else matching[ordinal])
        return sorted(found)
    # BYMONTHDAY with no BYMONTH is that day of every month (RFC 5545); otherwise DTSTART's month
    months = rule.bymonth or (list(range(1, 13)) if rule.bymonthday else [dtstart.month])
    return [date(year, m, d) for m in sorted(months) if 1 <= m <= 12 for d in _month_days(year, m, rule, dtstart)]


def expand_rule(dtstart: datetime, rule: Rule, window_start: datetime, window_end: datetime,
                until: Optional[datetime] = None) -> Expansion:
    """The wall times a rule gives from DTSTART (itself the first) that begin before `window_end`, up to its COUNT or UNTIL, all of them
    naive and on DTSTART's own clock. `until` is the rule's UNTIL on that clock. Moments before `window_start` are counted (for COUNT)
    and not returned."""
    at = dtstart.time()
    moments: List[datetime] = []
    counted = 0

    def take(moment: datetime) -> bool:
        """False when the rule is over."""
        nonlocal counted
        if until is not None and moment > until:
            return False
        if rule.count is not None and counted >= rule.count:
            return False
        if moment >= window_end:
            return False
        counted += 1
        if moment >= window_start:
            moments.append(moment)
        return len(moments) < MAX_OCCURRENCES

    if not take(dtstart):
        return Expansion(moments, True)
    # With no COUNT to keep, the periods long before the window are skipped (a daily meeting set up years ago)
    first = 0
    if rule.count is None and window_start > dtstart:
        if rule.freq in ("DAILY", "WEEKLY"):
            days = (window_start.date() - dtstart.date()).days
            first = max(0, days // ((7 if rule.freq == "WEEKLY" else 1) * rule.interval) - 1)
        else:
            months = (window_start.year - dtstart.year) * 12 + window_start.month - dtstart.month
            first = max(0, months // ((12 if rule.freq == "YEARLY" else 1) * rule.interval) - 1)
    for period in range(first, first + MAX_PERIODS):
        step = period * rule.interval
        if rule.freq == "DAILY":
            day = dtstart.date() + timedelta(days=step)
            if rule.bymonth and day.month not in rule.bymonth:
                candidates = []
            elif rule.bymonthday and day.day not in [d if d > 0 else monthdays.monthrange(day.year, day.month)[1] + 1 + d for d in rule.bymonthday]:
                candidates = []
            elif rule.byday and day.weekday() not in [w for _, w in rule.byday]:
                candidates = []
            else:
                candidates = [day]
        elif rule.freq == "WEEKLY":
            monday = dtstart.date() - timedelta(days=dtstart.weekday()) + timedelta(weeks=step)
            weekdays = sorted({w for _, w in rule.byday}) if rule.byday else [dtstart.weekday()]
            candidates = [monday + timedelta(days=w) for w in weekdays]
            if rule.bymonth:
                candidates = [d for d in candidates if d.month in rule.bymonth]
        elif rule.freq == "MONTHLY":
            index = dtstart.month - 1 + step
            year, month = dtstart.year + index // 12, index % 12 + 1
            if year > 9998:
                break
            candidates = [] if rule.bymonth and month not in rule.bymonth else \
                [date(year, month, d) for d in _month_days(year, month, rule, dtstart)]
        else:   # YEARLY
            year = dtstart.year + step
            if year > 9998:
                break
            candidates = _year_days(year, rule, dtstart)
        for day in candidates:
            moment = datetime.combine(day, at)
            if moment <= dtstart:
                continue
            if not take(moment):
                return Expansion(moments, True)
        if candidates and datetime.combine(candidates[0], at) >= window_end:
            return Expansion(moments, True)
    return Expansion(moments, False)


# -- events, as the room reads them


@dataclass
class Occurrence:
    """One booking: its event (the overridden occurrence's own when there is one), its times, and its recurrence id (the original
    start, in UTC, or a date) when it is an occurrence of a series."""
    event: Component
    uid: str
    start: datetime
    end: datetime
    all_day: bool
    recurrence_id: Optional[str] = None


@dataclass
class Reading:
    occurrences: List[Occurrence]
    skipped: List[str]          # why an event was left out (no event text in the words)
    not_expanded: List[str]     # the rule parts a series had that the room does not expand


def _as_aware(moment: Moment) -> datetime:
    """A date as the device's own midnight; an aware datetime as it is."""
    if isinstance(moment, datetime):
        return moment
    return datetime.combine(moment, time(0)).astimezone()


def recurrence_key(moment: Moment) -> str:
    """How an occurrence is named: its original start in UTC, or its date."""
    if isinstance(moment, datetime):
        return utc_text(moment)
    return moment.strftime("%Y%m%d")


def _bounds(event: Component, zones: Zones) -> Tuple[Moment, Moment]:
    start_prop = event.get("DTSTART")
    if start_prop is None:
        raise ICalError("an event with no DTSTART")
    start = parse_moment(start_prop.value, start_prop.params, zones)
    end_prop, duration = event.get("DTEND"), event.get("DURATION")
    if end_prop is not None:
        end = parse_moment(end_prop.value, end_prop.params, zones)
    elif duration is not None:
        end = start + parse_duration(duration.value)
    else:
        end = start + (timedelta(days=1) if not isinstance(start, datetime) else timedelta(0))
    if isinstance(start, datetime) != isinstance(end, datetime):
        raise ICalError("an event whose start and end are not both dates or both times")
    if end < start:
        raise ICalError("an event that ends before it starts")
    return start, end


def _moments(props: List[Property], zones: Zones) -> List[Moment]:
    found: List[Moment] = []
    for prop in props:
        if prop.params.get("VALUE", "").upper() == "PERIOD":
            continue
        for value in prop.value.split(","):
            if value.strip():
                found.append(parse_moment(value, prop.params, zones))
    return found


def _same(a: Moment, b: Moment) -> bool:
    if isinstance(a, datetime) and isinstance(b, datetime):
        return a == b
    a_day = a.date() if isinstance(a, datetime) else a
    b_day = b.date() if isinstance(b, datetime) else b
    return a_day == b_day


def read_events(texts: Sequence[str], window_start: datetime, window_end: datetime) -> Reading:
    """Every booking in calendar resources (each the text of one), from `window_start` to `window_end`: series expanded unless the
    server did, overridden occurrences in place of theirs, cancelled occurrences gone. An event that cannot be read is left out and
    named in `skipped` by why."""
    occurrences: List[Occurrence] = []
    skipped: List[str] = []
    not_expanded: List[str] = []
    for text in texts:
        try:
            calendars = parse(text)
        except ICalError as e:
            skipped.append(str(e))
            continue
        zones = Zones(calendars)
        events = [e for cal in calendars for e in cal.walk("VEVENT")]
        masters: Dict[str, Component] = {}
        overrides: Dict[str, List[Component]] = {}
        for event in events:
            uid = event.text("UID").strip()
            if event.get("RECURRENCE-ID") is not None:
                overrides.setdefault(uid, []).append(event)
            else:
                masters.setdefault(uid, event)
        for uid, event in masters.items():
            try:
                found, unknown = _expand_event(uid, event, overrides.get(uid, []), zones, window_start, window_end)
            except (ICalError, ValueError, OverflowError) as e:
                skipped.append(str(e) if isinstance(e, ICalError) else type(e).__name__)
                continue
            occurrences += found
            not_expanded += unknown
        for uid, extra in overrides.items():
            if uid in masters:
                continue
            for event in extra:   # an occurrence the server expanded, or one whose series is not in this resource
                try:
                    start, end = _bounds(event, zones)
                    rid = event.get("RECURRENCE-ID")
                    key = recurrence_key(parse_moment(rid.value, rid.params, zones))
                except (ICalError, ValueError, OverflowError) as e:
                    skipped.append(str(e) if isinstance(e, ICalError) else type(e).__name__)
                    continue
                occurrence = Occurrence(event, uid, _as_aware(start), _as_aware(end), not isinstance(start, datetime), key)
                if _in_window(occurrence, window_start, window_end):
                    occurrences.append(occurrence)
    occurrences.sort(key=lambda o: o.start)
    return Reading(occurrences, skipped, not_expanded)


def _in_window(occurrence: Occurrence, window_start: datetime, window_end: datetime) -> bool:
    """An occurrence that is under way at some moment of the window (one of no length, when it is in it)."""
    if occurrence.start == occurrence.end:
        return window_start <= occurrence.start < window_end
    return occurrence.end > window_start and occurrence.start < window_end


def _rule_starts(event: Component, start: Moment, rule: Rule, window_start: datetime, window_end: datetime) -> List[Moment]:
    """The starts a series' rule gives in a window, on the event's own clock: its zone's wall time, the device's clock for a floating
    time, or dates. The window is widened by a day each way, for the zones."""
    floating = isinstance(start, datetime) and not event.get("DTSTART").value.strip().upper().endswith("Z") \
        and not event.get("DTSTART").params.get("TZID")
    if isinstance(start, datetime):
        zone = None if floating else start.tzinfo
        wall = start.astimezone(zone).replace(tzinfo=None) if zone is not None else start.astimezone().replace(tzinfo=None)

        def on_clock(moment: datetime) -> datetime:
            return moment.astimezone(zone).replace(tzinfo=None) if zone is not None else moment.astimezone().replace(tzinfo=None)

        def back(moment: datetime) -> Moment:
            return _localize(moment, zone) if zone is not None else moment.astimezone()
    else:
        wall = datetime.combine(start, time(0))

        def on_clock(moment: datetime) -> datetime:
            return moment.astimezone().replace(tzinfo=None)

        def back(moment: datetime) -> Moment:
            return moment.date()
    until: Optional[datetime] = None
    if rule.until:
        if rule.until.endswith("Z"):
            until = on_clock(_naive(rule.until).replace(tzinfo=timezone.utc))
        elif "T" in rule.until:
            until = _naive(rule.until)
        else:
            until = datetime.combine(_naive(rule.until).date(), time(23, 59, 59))
    lo, hi = on_clock(window_start) - timedelta(days=1), on_clock(window_end) + timedelta(days=1)
    return [back(m) for m in expand_rule(wall, rule, lo, hi, until).moments]


def _expand_event(uid: str, event: Component, overrides: List[Component], zones: Zones, window_start: datetime,
                  window_end: datetime) -> Tuple[List[Occurrence], List[str]]:
    start, end = _bounds(event, zones)
    all_day = not isinstance(start, datetime)
    length = end - start
    rule_prop = event.get("RRULE")
    rdates = _moments(event.all("RDATE"), zones)
    if rule_prop is None and not rdates:
        occurrence = Occurrence(event, uid, _as_aware(start), _as_aware(end), all_day)
        return ([occurrence] if _in_window(occurrence, window_start, window_end) else []), []
    unknown: List[str] = []
    starts: List[Moment] = [start]
    if rule_prop is not None:
        rule = parse_rule(rule_prop.value)
        if rule.unknown:
            unknown = rule.unknown
        else:
            starts = _rule_starts(event, start, rule, window_start - length, window_end)
    for extra in rdates:
        if not any(_same(extra, s) for s in starts):
            starts.append(extra)
    exdates = _moments(event.all("EXDATE"), zones)
    by_rid: Dict[str, Component] = {}
    for override in overrides:
        rid = override.get("RECURRENCE-ID")
        by_rid[recurrence_key(parse_moment(rid.value, rid.params, zones))] = override
    found: List[Occurrence] = []
    seen = set()
    for moment in starts:
        if any(_same(moment, ex) for ex in exdates):
            continue
        key = recurrence_key(moment)
        if key in seen:
            continue
        seen.add(key)
        override = by_rid.pop(key, None)
        if override is not None:
            o_start, o_end = _bounds(override, zones)
            occurrence = Occurrence(override, uid, _as_aware(o_start), _as_aware(o_end), not isinstance(o_start, datetime), key)
        else:
            occurrence = Occurrence(event, uid, _as_aware(moment), _as_aware(moment + length), all_day, key)
        if _in_window(occurrence, window_start, window_end):
            found.append(occurrence)
    for key, override in by_rid.items():   # an occurrence moved into the window from a start the rule did not give here
        o_start, o_end = _bounds(override, zones)
        occurrence = Occurrence(override, uid, _as_aware(o_start), _as_aware(o_end), not isinstance(o_start, datetime), key)
        if _in_window(occurrence, window_start, window_end):
            found.append(occurrence)
    return found, unknown


# -- writing


def booking_text(uid: str, booking_tag: Optional[str], title: str, start: datetime, end: datetime, description: str,
                 sequence: int = 0, stamp: Optional[datetime] = None) -> str:
    """The calendar resource of a booking the room makes: one VEVENT with no organizer and no guests, its times in UTC."""
    event = Component("VEVENT")
    event.set("UID", uid)
    event.set("DTSTAMP", utc_text(stamp or datetime.now(timezone.utc)))
    event.set("DTSTART", utc_text(start))
    event.set("DTEND", utc_text(end))
    event.set("SUMMARY", escape(title))
    event.set("DESCRIPTION", escape(description))
    event.set("SEQUENCE", str(sequence))
    event.set("TRANSP", "OPAQUE")
    if booking_tag is not None:
        event.set("X-CROOM-BOOKING", booking_tag)
    cal = Component("VCALENDAR", [Property("VERSION", {}, "2.0"), Property("PRODID", {}, "-//Croom//Room booking//EN"),
                                  Property("CALSCALE", {}, "GREGORIAN")], [event])
    return serialize(cal)


def _moment_like(template: Property, moment: Moment, zones: Zones) -> Tuple[str, Dict[str, str]]:
    """A moment written the way a DTSTART is written: a date, a UTC time, a time in its TZID, or a floating time."""
    if not isinstance(moment, datetime):
        return moment.strftime("%Y%m%d"), {"VALUE": "DATE"}
    if template.value.strip().upper().endswith("Z"):
        return utc_text(moment), {}
    tzid = template.params.get("TZID")
    if tzid:
        return moment.astimezone(zones.get(tzid)).strftime("%Y%m%dT%H%M%S"), {"TZID": tzid}
    return moment.astimezone(local_zone()).strftime("%Y%m%dT%H%M%S"), {}


def mark_free(text: str, recurrence_id: Optional[str]) -> str:
    """The resource with the event, or its occurrence `recurrence_id`, marked free (TRANSP:TRANSPARENT): End now on a meeting the
    room did not book. An occurrence that has no overridden event of its own is given one, a copy of the series' event at its times.
    ICalError when the event or the occurrence is not there."""
    calendars = parse(text)
    zones = Zones(calendars)
    cal = calendars[0]
    events = list(cal.walk("VEVENT"))
    if not events:
        raise ICalError("no event in the resource")
    master = next((e for e in events if e.get("RECURRENCE-ID") is None), None)
    if recurrence_id is None:
        target = master or events[0]
        target.set("TRANSP", "TRANSPARENT")
        _bump(target)
        return serialize(cal)
    for event in events:
        rid = event.get("RECURRENCE-ID")
        if rid is not None and recurrence_key(parse_moment(rid.value, rid.params, zones)) == recurrence_id:
            event.set("TRANSP", "TRANSPARENT")
            _bump(event)
            return serialize(cal)
    if master is None or (master.get("RRULE") is None and master.get("RDATE") is None):
        raise ICalError("the occurrence is not in the resource")
    start, end = _bounds(master, zones)
    original = _naive(recurrence_id)
    if isinstance(start, datetime):
        moment: Moment = original.replace(tzinfo=timezone.utc)
    else:
        moment = original.date()
    copy = Component("VEVENT", [Property(p.name, dict(p.params), p.value) for p in master.properties
                                if p.name not in ("RRULE", "RDATE", "EXDATE", "EXRULE", "DTSTART", "DTEND", "DURATION", "RECURRENCE-ID",
                                                  "TRANSP", "SEQUENCE")],
                     [Component(c.name, list(c.properties), list(c.components)) for c in master.components])
    start_prop = master.get("DTSTART")
    value, params = _moment_like(start_prop, moment, zones)
    copy.set("RECURRENCE-ID", value, params)
    copy.set("DTSTART", value, params)
    value, params = _moment_like(start_prop, moment + (end - start), zones)
    copy.set("DTEND", value, params)
    copy.set("TRANSP", "TRANSPARENT")
    copy.set("SEQUENCE", master.text("SEQUENCE").strip() or "0")
    _bump(copy)
    cal.components.append(copy)
    return serialize(cal)


def move_booking(text: str, title: str, start: datetime, end: datetime) -> str:
    """The resource of a booking of the room's own, with its name and times as given and its SEQUENCE one higher."""
    calendars = parse(text)
    events = list(calendars[0].walk("VEVENT"))
    if not events:
        raise ICalError("no event in the resource")
    event = events[0]
    event.set("SUMMARY", escape(title))
    event.set("DTSTART", utc_text(start))
    event.set("DTEND", utc_text(end))
    event.remove("DURATION")
    _bump(event)
    return serialize(calendars[0])


def _bump(event: Component) -> None:
    try:
        sequence = int(event.text("SEQUENCE").strip() or "0")
    except ValueError:
        sequence = 0
    event.set("SEQUENCE", str(sequence + 1))
    event.set("DTSTAMP", utc_text(datetime.now(timezone.utc)))
