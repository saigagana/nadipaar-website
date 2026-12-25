// next-ferry.js - fills the "Next boats from Bhuvanghat" box on the home page.
// Timetable valid from 1 January 2027 (same as timetable.html).


var TIMES = {
  r1: {
    monSat: ['05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'],
    sun: ['06:00', '06:45', '07:30', '08:15', '09:00', '09:45', '10:30', '11:15', '12:00', '12:45', '13:30', '14:15', '15:00', '15:45', '16:30', '17:15', '18:00', '18:45', '19:30', '20:15', '21:00']
  },
  r2: {
    monSat: ['05:40', '06:40', '07:40', '08:40', '09:40', '10:40', '11:40', '12:40', '13:40', '14:40', '15:40', '16:40', '17:40', '18:40'],
    sun: ['06:40', '08:40', '10:40', '12:40', '14:40', '16:40', '18:40']
  }
};

function toMinutes(t) {
  var parts = t.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function format(total) {
  var h = Math.floor(total / 60);
  var m = total % 60;

  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function nextAfter(list, nowMinutes) {
  for (var i = 0; i < list.length; i++) {
    if (toMinutes(list[i]) >= nowMinutes) return toMinutes(list[i]);
  }
  return null;
}

function show(id, total) {
  document.getElementById(id).textContent = total === null ? 'No more boats today' : format(total);
}

function update() {
  var now = new Date();
  var day = now.getDay(); // 0 = Sunday
  var nowMinutes = now.getHours() * 60 + now.getMinutes();

  var r1 = day === 0 ? TIMES.r1.sun : TIMES.r1.monSat;
  var r2 = day === 0 ? TIMES.r2.sun : TIMES.r2.monSat;
  if (day === 5) {
    // The 05:40 Island Line boat does not run on Fridays.
    r2 = r2.filter(function (t) { return t !== '05:40'; });
  }
  show('nf-r1', nextAfter(r1, nowMinutes));
  show('nf-r2', nextAfter(r2, nowMinutes));
}

update();
setInterval(update, 60000);
