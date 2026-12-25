(function () {
  var U = "https://rvyqjssqhdehlvbpjtvj.supabase.co/rest/v1/events",
    K = "sb_publishable_scJHPzPE4qVi8LObOkbp_A_IFjToDM2";
  var H = { apikey: K, Authorization: "Bearer " + K };
  var M = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  var D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var ev = [],
    now = new Date(),
    cy = now.getFullYear(),
    cm = now.getMonth();
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function key(y, m, d) {
    return y + "-" + pad(m + 1) + "-" + pad(d);
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function bdays(y) {
    return (window.BIRTHDAYS || [])
      .filter(function (b) {
        return /^\d\d-\d\d$/.test(b.date);
      })
      .map(function (b) {
        return {
          title: b.name + "'s birthday",
          event_date: y + "-" + b.date,
          bday: 1,
        };
      });
  }
  let local = [];
  try {
    local = JSON.parse(localStorage.getItem("family-events") || "[]")
      .map((e) => ({
        title: e.Event,
        event_date: e.Date,
        who_added: "this browser only",
      }))
      .filter((e) => e.title && /^\d{4}-\d{2}-\d{2}$/.test(e.event_date));
  } catch {
    local = [];
  }
  function onDay(k) {
    var y = +k.slice(0, 4);
    return ev.concat(local, bdays(y)).filter(function (e) {
      return e.event_date === k;
    });
  }
  function month() {
    var g = document.getElementById("grid"),
      first = new Date(cy, cm, 1).getDay(),
      n = new Date(cy, cm + 1, 0).getDate(),
      t = key(now.getFullYear(), now.getMonth(), now.getDate());
    document.getElementById("mname").textContent = M[cm] + " " + cy;
    var h = D.map(function (d) {
      return '<div class="dow">' + d + "</div>";
    }).join("");
    for (var i = 0; i < first; i++) h += '<div class="day empty"></div>';
    for (var d = 1; d <= n; d++) {
      var k = key(cy, cm, d),
        es = onDay(k);
      h +=
        '<button type="button" data-date="' +
        k +
        '" aria-label="' +
        esc(k + " " + es.map((e) => e.title).join(", ")) +
        '" class="day' +
        (k === t ? " today" : "") +
        '"><span class="num">' +
        d +
        "</span>" +
        es
          .map(function (e) {
            return (
              '<span class="chip' +
              (e.bday ? " bd" : "") +
              '">' +
              esc(e.title) +
              "</span>"
            );
          })
          .join("") +
        "</button>";
    }
    g.innerHTML = h;
    const selected = document.getElementById("selected");
    selected.textContent =
      "Choose a day to see events and fill in the date below.";
    for (const day of g.querySelectorAll("button")) {
      day.onclick = () => {
        const date = day.dataset.date;
        document.getElementById("cd").value = date;
        for (const cell of g.querySelectorAll("button"))
          cell.setAttribute("aria-pressed", String(cell === day));
        selected.textContent =
          new Date(date + "T12:00:00").toLocaleDateString("en-US", {
            dateStyle: "long",
          }) +
          " — " +
          (onDay(date)
            .map((e) => [e.title, e.event_time].filter(Boolean).join(" · "))
            .join(" / ") || "No events yet");
      };
    }
  }
  function upcoming() {
    var t = key(now.getFullYear(), now.getMonth(), now.getDate()),
      y = now.getFullYear();
    var all = ev
      .concat(local, bdays(y), bdays(y + 1))
      .filter(function (e) {
        return e.event_date >= t;
      })
      .sort(function (a, b) {
        return a.event_date < b.event_date
          ? -1
          : a.event_date > b.event_date
            ? 1
            : 0;
      })
      .slice(0, 12);
    var u = document.getElementById("up");
    if (!all.length) {
      u.innerHTML =
        '<li class="none">Nothing coming up yet. Add the first event below!</li>';
      return;
    }
    u.innerHTML = all
      .map(function (e) {
        var p = e.event_date.split("-"),
          dt = new Date(+p[0], +p[1] - 1, +p[2]);
        return (
          '<li><div class="when"><b>' +
          M[dt.getMonth()].slice(0, 3) +
          " " +
          dt.getDate() +
          "</b><span>" +
          D[dt.getDay()] +
          '</span></div><div><div class="what">' +
          esc(e.title) +
          '</div><div class="who">' +
          (e.event_time ? esc(e.event_time) + " &middot; " : "") +
          (e.bday ? "Birthday" : "Added by " + esc(e.who_added || "family")) +
          "</div></div></li>"
        );
      })
      .join("");
  }
  document.getElementById("today").onclick = () => {
    now = new Date();
    cy = now.getFullYear();
    cm = now.getMonth();
    month();
    document.querySelector(".today").click();
  };
  const sync = document.getElementById("sync");
  function load() {
    fetch(
      U + "?select=title,event_date,event_time,who_added&order=event_date",
      { headers: H },
    )
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!Array.isArray(j)) throw Error();
        ev = j;
        sync.textContent = "";
        month();
        upcoming();
      })
      .catch(function () {
        sync.textContent =
          "Shared website events are unavailable. You can still add events directly to Google Calendar.";
        month();
        upcoming();
      });
  }
  document.getElementById("prev").onclick = function () {
    cm--;
    if (cm < 0) {
      cm = 11;
      cy--;
    }
    month();
  };
  document.getElementById("next").onclick = function () {
    cm++;
    if (cm > 11) {
      cm = 0;
      cy++;
    }
    month();
  };
  var f = document.getElementById("addf"),
    msg = f.querySelector(".msg");
  document.getElementById("google-event").onclick = function () {
    const {title, date, time} = f.elements;
    if (!title.reportValidity() || !date.reportValidity()) return;
    if (!title.value.trim()) {msg.textContent="Enter the event name.";return;}
    const start = new Date(date.value + "T00:00:00Z");
    const raw = time.value.trim();
    const match = raw.match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?$/i);
    const hour = match && Number(match[1]);
    if (raw && (!match || (match[3] ? hour<1 || hour>12 : hour>23))) {
      msg.textContent="Use a time like 6:00 PM or 18:00.";
      return;
    }
    if (match) {
      const h = match[3] ? hour%12 + (/pm/i.test(match[3]) ? 12 : 0) : hour;
      start.setUTCHours(h, Number(match[2] || 0));
    }
    const end = new Date(start.getTime() + (match ? 3600000 : 86400000));
    const format = d => d.toISOString().slice(0, match ? 19 : 10).replace(/[-:]/g,"");
    const params = new URLSearchParams({
      action:"TEMPLATE", text:title.value.trim(), dates:format(start)+"/"+format(end),
      ctz:"America/Chicago"
    });
    window.open("https://calendar.google.com/calendar/render?"+params,"_blank","noopener,noreferrer");
    msg.textContent="Choose Family in Google Calendar, review the time and save.";
  };
  f.onsubmit = function (e) {
    e.preventDefault();
    if (f.elements._honey.value) return;
    var b = f.querySelector("button");
    b.disabled = true;
    b.textContent = "Adding...";
    var body = {
      title: f.elements.title.value.trim(),
      event_date: f.elements.date.value,
      event_time: f.elements.time.value.trim() || null,
      who_added: f.elements.who.value.trim() || null,
    };
    if (!body.title || !body.who_added) {
      msg.textContent = "Enter the event and your name.";
      b.disabled = false;
      b.textContent = "Add to the calendar";
      return;
    }
    fetch(U, {
      method: "POST",
      headers: Object.assign(
        { "Content-Type": "application/json", Prefer: "return=minimal" },
        H,
      ),
      body: JSON.stringify(body),
    })
      .then(function (r) {
        if (!r.ok) throw 0;
        msg.className = "msg";
        msg.textContent = "Added! It is on the calendar now.";
        msg.style.display = "block";
        var p = body.event_date.split("-");
        cy = +p[0];
        cm = +p[1] - 1;
        f.reset();
        load();
      })
      .catch(function () {
        msg.className = "msg err";
        msg.textContent =
          "Website save failed. Use Open in Google Calendar below the form fields to save it there.";
        msg.style.display = "block";
      })
      .then(function () {
        b.disabled = false;
        b.textContent = "Add to the calendar";
      });
  };
  var s = document.getElementById("bnames");
  if (s) {
    var nd = (window.BIRTHDAYS || [])
      .filter(function (b) {
        return !b.date;
      })
      .map(function (b) {
        return b.name;
      });
    s.textContent = nd.join(", ");
    if (!nd.length) document.getElementById("bsoon").style.display = "none";
  }
  month();
  upcoming();
  load();
})();
