/* Calculadora de ROI de automatización — Archon. 100 % cliente, sin envío de datos. */
(function (root) {
  'use strict';
  var WEEKS_PER_MONTH = 52 / 12;
  var MAX_MONTHS = 60;

  function num(v, d) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : d; }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }

  /* Factor de rendimiento del mes m (1..): rampa lineal hasta el mes ramp+1. */
  function factor(m, ramp) { return ramp <= 0 ? 1 : Math.min(1, m / (ramp + 1)); }

  function simulate(p) {
    var grossHours = p.tasks * p.minutes / 60 * p.people * WEEKS_PER_MONTH;
    var hoursSaved = grossHours * p.coverage;
    var steadySavings = hoursSaved * p.hourCost + p.errorsEur;
    var steadyNet = steadySavings - p.maintenance;
    var cum = -p.impl, series = [cum], benefit12 = 0, payback = null, prev = cum;
    for (var m = 1; m <= MAX_MONTHS; m++) {
      var s = steadySavings * factor(m, p.ramp);
      cum = prev + s - p.maintenance;
      if (m <= 12) benefit12 += s;
      if (payback === null) {
        if (p.impl === 0 && cum >= 0) payback = 0;
        else if (prev < 0 && cum >= 0) payback = (m - 1) + (-prev) / (cum - prev);
      }
      series.push(cum); prev = cum;
    }
    var cost12 = p.impl + 12 * p.maintenance;
    return {
      grossHours: grossHours, hoursSaved: hoursSaved,
      fte: hoursSaved / (p.hoursYear / 12),
      steadySavings: steadySavings, steadyNet: steadyNet,
      yearNet: steadyNet * 12, cum12: series[12], cost12: cost12, benefit12: benefit12,
      roi12: cost12 > 0 ? series[12] / cost12 : null,
      payback: payback, series: series
    };
  }

  /* Volumen mínimo (tareas/semana por persona) para tener payback <= 12 meses. */
  function breakEvenTasks(p) {
    var lo = 0, hi = Math.max(p.tasks, 1) * 64, q;
    function ok(t) { q = {}; for (var k in p) q[k] = p[k]; q.tasks = t; return simulate(q).cum12 >= 0; }
    if (!ok(hi)) return null;
    for (var i = 0; i < 50; i++) { var mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    return hi;
  }

  function scenario(p, covMul, rampAdd) {
    var q = {}; for (var k in p) q[k] = p[k];
    q.coverage = clamp(p.coverage * covMul, 0, 1); q.ramp = p.ramp + rampAdd;
    return simulate(q);
  }

  var api = { simulate: simulate, breakEvenTasks: breakEvenTasks, scenario: scenario, num: num, clamp: clamp, factor: factor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ArchonROI = api;
  if (typeof document === 'undefined') return;

  /* ---------- UI ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var fmtEur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var fmtNum = function (n, d) { return new Intl.NumberFormat('es-ES', { maximumFractionDigits: d == null ? 0 : d }).format(n); };
  var fmtMonths = function (m) { return m === null ? 'No se recupera en 5 años' : (m === 0 ? 'Inmediato' : fmtNum(m, 1) + ' meses'); };
  var fmtPct = function (r) { return r === null ? '—' : fmtNum(r * 100, 0) + ' %'; };

  var PRESETS = {
    facturas: { tasks: 25, minutes: 12, people: 2, hourCost: 18, coverage: 70, impl: 3500, maintenance: 90, ramp: 2, errorsEur: 0 },
    informes: { tasks: 6, minutes: 45, people: 1, hourCost: 30, coverage: 80, impl: 2500, maintenance: 60, ramp: 1, errorsEur: 0 },
    atencion: { tasks: 60, minutes: 6, people: 3, hourCost: 16, coverage: 55, impl: 6000, maintenance: 180, ramp: 3, errorsEur: 0 },
    pedidos: { tasks: 40, minutes: 8, people: 2, hourCost: 15, coverage: 75, impl: 4000, maintenance: 120, ramp: 2, errorsEur: 150 }
  };
  var FIELDS = ['tasks', 'minutes', 'people', 'hourCost', 'coverage', 'impl', 'maintenance', 'ramp', 'errorsEur'];

  function read() {
    var p = {};
    FIELDS.forEach(function (f) { p[f] = num($(f).value, NaN); });
    var bad = FIELDS.some(function (f) { return !isFinite(p[f]) || p[f] < 0; });
    if (bad) return null;
    p.coverage = clamp(p.coverage, 0, 100) / 100;
    p.ramp = Math.round(clamp(p.ramp, 0, 12));
    p.people = Math.max(0, Math.round(p.people));
    p.hoursYear = clamp(num($('hoursYear').value, 1760), 1, 8760);
    return p;
  }

  function drawChart(series, payback) {
    var W = 640, H = 220, padL = 8, padB = 22, padT = 10, n = 25;
    var vals = series.slice(0, n), max = Math.max.apply(null, vals.concat([1])), min = Math.min.apply(null, vals.concat([-1]));
    var range = max - min, y0 = padT + (max / range) * (H - padT - padB);
    var bw = (W - padL * 2) / n, out = '';
    vals.forEach(function (v, i) {
      var h = Math.abs(v) / range * (H - padT - padB), y = v >= 0 ? y0 - h : y0;
      out += '<rect x="' + (padL + i * bw + 1.5).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw - 3).toFixed(1) +
        '" height="' + Math.max(h, 1).toFixed(1) + '" fill="' + (v >= 0 ? '#CFB53B' : '#6E6659') + '"><title>Mes ' + i + ': ' + fmtEur.format(v) + '</title></rect>';
    });
    out += '<line x1="0" x2="' + W + '" y1="' + y0.toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="#0B0B0B" stroke-opacity=".35"/>';
    [0, 6, 12, 18, 24].forEach(function (m) {
      out += '<text x="' + (padL + m * bw + bw / 2).toFixed(1) + '" y="' + (H - 5) + '" font-size="10" text-anchor="middle" fill="#4A4A4A">' + m + '</text>';
    });
    $('chart').innerHTML = out;
    $('chart-note').textContent = payback === null || payback > 24
      ? 'Saldo acumulado por mes (€). En los primeros 24 meses no llega a positivo.'
      : 'Saldo acumulado por mes (€). Pasa a positivo en el mes ' + Math.ceil(payback) + '.';
  }

  function verdict(p, r, be) {
    if (p.tasks * p.minutes * p.people === 0) return '';
    if (r.steadyNet <= 0) {
      return 'Con estos datos el ahorro mensual (' + fmtEur.format(r.steadySavings) + ') no cubre el mantenimiento (' + fmtEur.format(p.maintenance) + '). No compensa automatizar este proceso tal como está: sube el volumen, apunta a una tarea más cara o baja el coste de mantenimiento.';
    }
    if (r.payback === null) return 'Sale positivo cada mes, pero la inversión no se recupera en 5 años. Revisa el coste de implantación.';
    var base = r.payback <= 12
      ? 'Se recupera en ' + fmtNum(r.payback, 1) + ' meses: dentro del primer año.'
      : 'Se recupera en ' + fmtNum(r.payback, 1) + ' meses: pasado el primer año. Aceptable si el proceso es estable.';
    if (be !== null) base += ' Para recuperar la inversión en 12 meses hacen falta unas ' + fmtNum(be, 1) + ' tareas por persona y semana (ahora: ' + fmtNum(p.tasks, 1) + ').';
    return base;
  }

  var lastSummary = '';
  function render() {
    var p = read(), out = $('out');
    if (!p) { out.hidden = true; $('empty').hidden = false; return; }
    $('empty').hidden = true; out.hidden = false;
    var r = simulate(p), be = breakEvenTasks(p);
    $('o-hours').textContent = fmtNum(r.hoursSaved, 1) + ' h/mes';
    $('o-fte').textContent = '≈ ' + fmtNum(r.fte * 100, 0) + ' % de una jornada completa';
    $('o-month').textContent = fmtEur.format(r.steadyNet);
    $('o-year').textContent = fmtEur.format(r.yearNet) + ' al año en régimen estable';
    $('o-payback').textContent = fmtMonths(r.payback);
    $('o-roi').textContent = fmtPct(r.roi12);
    $('o-roi-note').textContent = 'Beneficio neto a 12 meses: ' + fmtEur.format(r.cum12);
    var sc = [['Prudente', scenario(p, 0.6, 2)], ['Base', r], ['Optimista', scenario(p, 1.15, -1)]];
    $('scen').innerHTML = sc.map(function (s) {
      return '<tr><th scope="row">' + s[0] + '</th><td>' + fmtNum(s[1].hoursSaved, 1) + ' h</td><td>' + fmtMonths(s[1].payback).replace('No se recupera en 5 años', 'No se recupera') + '</td><td>' + fmtPct(s[1].roi12) + '</td></tr>';
    }).join('');
    $('verdict').textContent = verdict(p, r, be);
    drawChart(r.series, r.payback);
    lastSummary = 'Calculadora de ROI de automatización (archonconsultancies.com/herramientas/calculadora-roi-automatizacion)\n' +
      'Volumen: ' + fmtNum(p.tasks, 1) + ' tareas/semana por persona × ' + p.people + ' personas × ' + fmtNum(p.minutes, 1) + ' min. Automatización efectiva: ' + fmtNum(p.coverage * 100, 0) + ' %.\n' +
      'Horas ahorradas: ' + fmtNum(r.hoursSaved, 1) + ' h/mes. Ahorro neto: ' + fmtEur.format(r.steadyNet) + '/mes (' + fmtEur.format(r.yearNet) + '/año).\n' +
      'Inversión: ' + fmtEur.format(p.impl) + ' + ' + fmtEur.format(p.maintenance) + '/mes. Payback: ' + fmtMonths(r.payback) + '. ROI a 12 meses: ' + fmtPct(r.roi12) + '.';
  }

  function applyPreset(key) {
    var pr = PRESETS[key]; if (!pr) return;
    FIELDS.forEach(function (f) { $(f).value = pr[f]; });
    render();
  }

  function init() {
    FIELDS.concat(['hoursYear']).forEach(function (f) { $(f).addEventListener('input', render); });
    document.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () { applyPreset(b.getAttribute('data-preset')); });
    });
    $('calc-hour').addEventListener('click', function () {
      var sal = num($('salary').value, NaN), ss = num($('ss').value, NaN), hy = num($('hoursYear').value, NaN);
      if (!isFinite(sal) || !isFinite(ss) || !isFinite(hy) || sal <= 0 || hy <= 0) { $('hour-msg').textContent = 'Introduce salario, % de cargas y horas al año.'; return; }
      var h = sal * (1 + ss / 100) / hy;
      $('hourCost').value = (Math.round(h * 100) / 100).toString();
      $('hour-msg').textContent = 'Coste hora: ' + fmtNum(h, 2) + ' €';
      render();
    });
    $('copy').addEventListener('click', function () {
      var done = function () { $('copy').textContent = 'Resumen copiado'; setTimeout(function () { $('copy').textContent = 'Copiar resumen'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastSummary).then(done, function () {});
    });
    applyPreset('facturas');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
