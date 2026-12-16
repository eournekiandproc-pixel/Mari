(function () {
  // ---------- Weeks grid ----------
  var ROWS = 90, COLS = 52, TOTAL = ROWS * COLS;
  var weeksEl = document.getElementById('weeks');
  var birth = document.getElementById('birth');
  var span = document.getElementById('span');
  var ageOut = document.getElementById('ageOut');
  var cells = [];

  var today = new Date();
  birth.max = today.toISOString().slice(0, 10);

  for (var r = 0; r < ROWS; r++) {
    var row = document.createElement('div');
    row.className = 'wrow';
    row.style.setProperty('--r', r);
    var age = document.createElement('span');
    age.className = 'age';
    age.textContent = (r % 10 === 0 && r > 0) ? r : '';
    var wc = document.createElement('div');
    wc.className = 'wcells';
    for (var c = 0; c < COLS; c++) {
      var i = document.createElement('i');
      wc.appendChild(i);
      cells.push(i);
    }
    row.appendChild(age);
    row.appendChild(wc);
    weeksEl.appendChild(row);
  }

  function fmt(n) { return n.toLocaleString('en-US'); }

  function update() {
    var years = parseInt(span.value, 10);
    ageOut.textContent = years + ' years';
    var expected = Math.min(TOTAL, years * COLS);
    var lived = -1;
    if (birth.value) {
      var b = new Date(birth.value + 'T00:00:00');
      lived = Math.floor((today - b) / (7 * 24 * 3600 * 1000));
      if (lived < 0) lived = 0;
      if (lived > TOTAL) lived = TOTAL;
    }
    for (var k = 0; k < TOTAL; k++) {
      var cls = '';
      if (lived >= 0 && k < lived) cls = 'l';
      else if (lived >= 0 && k === lived) cls = 'n';
      else if (k < expected) cls = 'r';
      cells[k].className = cls;
    }
    var left = Math.max(0, expected - Math.max(lived, 0));
    document.getElementById('rLived').textContent = lived >= 0 ? fmt(lived) : '0';
    document.getElementById('rLeft').textContent = fmt(left);
    document.getElementById('rPct').textContent = lived >= 0 ? Math.min(100, Math.round(lived / expected * 100)) + '%' : '0%';
  }
  birth.addEventListener('input', update);
  span.addEventListener('input', update);
  update();

  // ---------- Life expectancy chart ----------
  var data = [
    [1900,32],[1910,33],[1920,34],[1930,38],[1940,42],[1950,46],[1960,52],
    [1970,58],[1980,63],[1990,65],[2000,67],[2010,70],[2019,72.6],[2021,71],[2023,73.3]
  ];
  var svg = document.getElementById('chart');
  var W = 720, H = 340, L = 44, R = 20, T = 20, B = 36;
  var x0 = 1900, x1 = 2023, y0 = 20, y1 = 80;
  function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
  function Y(v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); }
  var s = '';
  [20, 40, 60, 80].forEach(function (v) {
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" style="stroke:var(--line)" stroke-width="1"/>';
    s += '<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
  });
  [1900, 1925, 1950, 1975, 2000, 2023].forEach(function (v) {
    s += '<text x="' + X(v) + '" y="' + (H - 10) + '" text-anchor="middle">' + v + '</text>';
  });
  var pts = data.map(function (d) { return X(d[0]).toFixed(1) + ',' + Y(d[1]).toFixed(1); });
  s += '<polygon points="' + X(1900) + ',' + Y(y0) + ' ' + pts.join(' ') + ' ' + X(2023) + ',' + Y(y0) + '" style="fill:var(--lived)" opacity=".12"/>';
  s += '<polyline points="' + pts.join(' ') + '" fill="none" style="stroke:var(--lived)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  // end labels
  s += '<circle cx="' + X(1900) + '" cy="' + Y(32) + '" r="5" style="fill:var(--lived)"/>';
  s += '<text x="' + (X(1900) + 10) + '" y="' + (Y(32) - 10) + '" style="font-weight:600;fill:var(--ink)">~32 years</text>';
  s += '<circle cx="' + X(2023) + '" cy="' + Y(73.3) + '" r="5" style="fill:var(--now)"/>';
  s += '<text x="' + (X(2023) - 10) + '" y="' + (Y(73.3) - 12) + '" text-anchor="end" style="font-weight:600;fill:var(--ink)">~73 years</text>';
  // dip note
  s += '<text x="' + X(2021) + '" y="' + (Y(71) + 26) + '" text-anchor="middle">2021 dip</text>';
  svg.innerHTML = s;

  // ---------- Animal lifespans (log scale) ----------
  var animals = [
    { n: 'Mayfly (adult)', v: 0.0027, t: '1 day' },
    { n: 'Housefly (adult)', v: 0.08, t: '~1 month' },
    { n: 'House mouse', v: 2, t: '2 years' },
    { n: 'Dog', v: 12, t: '10–15 years' },
    { n: 'Elephant', v: 65, t: '~65 years' },
    { n: 'Human (global avg)', v: 73, t: '~73 years', me: true },
    { n: 'Giant tortoise', v: 150, t: '150+ years' },
    { n: 'Greenland shark', v: 270, t: '250+ years' },
    { n: 'Ocean quahog clam', v: 507, t: '507 years' }
  ];
  var barsEl = document.getElementById('bars');
  var minL = -3, maxL = Math.log10(600);
  animals.forEach(function (a) {
    var pct = (Math.log10(a.v) - minL) / (maxL - minL) * 100;
    pct = Math.max(2, Math.min(100, pct));
    var d = document.createElement('div');
    d.className = 'bar' + (a.me ? ' me' : '');
    d.innerHTML = '<span>' + a.n + '</span><div class="track"><div class="fill" style="width:' + pct + '%"></div><span class="val ' + (pct < 22 ? 'out' : '') + '" style="' + (pct < 22 ? 'left:calc(' + pct + '% + .5rem)' : '') + '">' + a.t + '</span></div>';
    barsEl.appendChild(d);
  });

  // remove intro animation class after it plays so re-renders stay still
  setTimeout(function () { weeksEl.classList.remove('intro'); }, 2500);
})();
