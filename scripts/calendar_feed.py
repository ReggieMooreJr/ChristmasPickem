"""Build the subscribe-only feed from public website data, without submitter details."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import sys
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

from icalendar import Calendar, Event


def events():
    source = Path("js/calendar.js").read_text()
    url = re.search(r'U = "([^"]+)"', source)[1]
    key = re.search(r'K = "([^"]+)"', source)[1]
    req = Request(url + "?select=title,event_date,event_time&order=event_date,title",
                  headers={"apikey": key, "Authorization": "Bearer " + key})
    with urlopen(req, timeout=20) as response:
        return json.load(response)


def start_time(day, value):
    for fmt in ("%I:%M %p", "%I %p", "%H:%M", "%H:%M:%S", "%I:%M%p", "%I%p"):
        try:
            clock = dt.datetime.strptime(value, fmt).time()
            return dt.datetime.combine(day, clock, ZoneInfo("America/Chicago")).astimezone(dt.timezone.utc)
        except ValueError:
            pass
    return day


def build(rows):
    cal = Calendar()
    cal.add("prodid", "-//Moore Ross Family//Family Calendar//EN")
    cal.add("version", "2.0")
    cal.add("x-wr-calname", "Moore Ross Family")
    seen = set()

    def add(title, start, birthday=False):
        uid = hashlib.sha256((title.casefold()+str(start)).encode()).hexdigest()[:32]
        if uid in seen:
            return
        seen.add(uid)
        event = Event()
        event.add("uid", uid+"@moore-ross-family-christmas-prod.surge.sh")
        event.add("dtstamp", dt.datetime(2026, 1, 1, tzinfo=dt.timezone.utc))
        event.add("summary", title)
        event.add("dtstart", start)
        if birthday:
            event.add("rrule", {"freq": "yearly"})
        cal.add_component(event)

    for name, date in re.findall(r'name:\s*"([^"]+)",\s*date:\s*"(\d\d-\d\d)"', Path("js/birthdays.js").read_text()):
        add(name+"'s birthday", dt.date.fromisoformat("2026-"+date), True)
    if not seen:
        raise ValueError("Birthday list unavailable")
    for row in rows:
        title = " ".join(row["title"].split())
        time = (row.get("event_time") or "").strip()
        day = dt.date.fromisoformat(row["event_date"])
        start = start_time(day, time)
        if time and start == day:
            title += " (" + time + ")"
        add(title, start)
    return cal.to_ical()


if __name__ == "__main__":
    data = [] if "--birthdays" in sys.argv else events()
    Path("family.ics").write_bytes(build(data))
    print(f"Included {len(data)} shared event rows plus birthdays.")
