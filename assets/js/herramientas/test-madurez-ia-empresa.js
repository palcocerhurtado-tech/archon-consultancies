/* Test de madurez en IA y automatización — Archon. 100 % cliente, sin envío de datos. */
(function (root) {
  'use strict';

  var AREAS = [
    { id: 'procesos', name: 'Procesos', weight: 25, hint: 'Qué está escrito, medido y vigilado' },
    { id: 'datos', name: 'Datos', weight: 25, hint: 'Dónde viven y cuánto te puedes fiar' },
    { id: 'herramientas', name: 'Herramientas', weight: 20, hint: 'Si el software se deja conectar' },
    { id: 'equipo', name: 'Equipo', weight: 15, hint: 'Responsable, actitud y reglas' },
    { id: 'marketing', name: 'Marketing', weight: 15, hint: 'Medición, seguimiento y contenido' }
  ];

  /* Cada pregunta: 4 respuestas (0 a 3) + impacto (1-3) y la recomendación que se activa si la respuesta es baja. */
  var Q = [
    { id: 'p1', area: 'procesos', impact: 3, q: '¿Están documentados los procesos que se repiten cada semana?',
      o: ['Nada: cada persona lo hace a su manera', 'Algunos, en notas sueltas', 'Los principales, en documentos que se actualizan a veces', 'Todos los clave, con responsable y revisión'],
      rec: { t: 'Documenta tus 5 procesos más repetitivos', d: 'Escribe paso a paso quién hace qué, con qué herramienta y qué excepciones existen. Es el requisito previo de cualquier automatización: no se puede automatizar lo que nadie sabe describir.' } },
    { id: 'p2', area: 'procesos', impact: 3, q: '¿Sabes cuánto tiempo consume cada tarea repetitiva?',
      o: ['Ni idea', 'Una estimación a ojo', 'Medimos las 3-5 principales', 'Medimos horas y errores de forma recurrente'],
      rec: { t: 'Mide horas y errores durante dos semanas', d: 'Apunta minutos por tarea y número de incidencias. Con esos datos sale el ROI real de cada automatización y se ve cuál va primero (la calculadora de ROI de Archon te ayuda).' } },
    { id: 'p3', area: 'procesos', impact: 2, q: '¿Qué pasa cuando una tarea repetitiva falla o se retrasa?',
      o: ['Nos enteramos cuando el cliente se queja', 'Alguien lo ve y lo arregla a mano', 'Hay una revisión periódica', 'Salta una alerta y hay un responsable asignado'],
      rec: { t: 'Define quién vigila cada proceso y cómo se avisa', d: 'Un proceso automatizado sin dueño ni alertas se rompe en silencio. Fija un responsable y un aviso (correo o chat) para los fallos antes de automatizar nada.' } },

    { id: 'd1', area: 'datos', impact: 3, q: '¿Dónde viven los datos de clientes y pedidos?',
      o: ['En hojas de cálculo y correos de cada persona', 'En varias herramientas sin conexión entre sí', 'En un CRM o ERP principal, con algún duplicado', 'En una fuente única y limpia'],
      rec: { t: 'Elige una fuente única para clientes y pedidos', d: 'Decide qué sistema manda (CRM o ERP), deduplica y migra lo disperso. Un agente de IA con datos duplicados responde mal a escala.' } },
    { id: 'd2', area: 'datos', impact: 2, q: '¿Con qué frecuencia se revisan y actualizan esos datos?',
      o: ['Nunca de forma ordenada', 'Cuando surge un problema', 'Revisión trimestral o mensual', 'Reglas de validación en la entrada y limpieza periódica'],
      rec: { t: 'Añade validación en la entrada de datos', d: 'Campos obligatorios, formatos fijos y una limpieza mensual de duplicados. Es la mejora más barata y la que más errores evita aguas abajo.' } },
    { id: 'd3', area: 'datos', impact: 3, q: '¿Puedes sacar un informe de ventas y margen sin pedírselo a nadie?',
      o: ['No, es imposible hoy', 'Sí, con horas de trabajo manual', 'Sí, con algo de esfuerzo', 'Sí, en un panel que se actualiza solo'],
      rec: { t: 'Monta un panel mínimo de ventas y margen', d: 'Tres cifras que se actualicen solas (ventas, margen, pedidos pendientes). Demuestra que los datos son fiables y es la base para cualquier informe automático.' } },

    { id: 'h1', area: 'herramientas', impact: 3, q: '¿Tus herramientas principales se conectan entre sí?',
      o: ['No: copiamos y pegamos', 'Solo exportando e importando CSV', 'Con algunas integraciones nativas', 'Con integraciones por API (n8n, Make u otras)'],
      rec: { t: 'Conecta las dos herramientas que más copias a mano', d: 'Empieza por el paso manual más frecuente entre dos sistemas (por ejemplo pedido a facturación) y automatízalo con n8n o Make. Es el primer proyecto típico: pequeño, medible y reversible.' } },
    { id: 'h2', area: 'herramientas', impact: 2, q: '¿Se usa ya alguna automatización o IA en el trabajo diario?',
      o: ['No', 'Pruebas individuales (por ejemplo ChatGPT) sin criterio común', 'Algún flujo automatizado en producción', 'Varios flujos, con seguimiento de resultados'],
      rec: { t: 'Pon en producción un primer flujo con supervisión humana', d: 'Elige una tarea de bajo riesgo (clasificar correos, extraer datos de facturas) y deja una persona que revise las salidas la primera semana.' } },
    { id: 'h3', area: 'herramientas', impact: 1, q: '¿Tu software tiene API o permite automatizar?',
      o: ['No lo sé o es software cerrado de escritorio', 'Algunas herramientas sí', 'La mayoría sí', 'Lo exigimos al elegir cualquier herramienta'],
      rec: { t: 'Revisa qué herramientas permiten API o webhooks', d: 'Haz un inventario de tus herramientas y marca cuáles exponen API. Evita renovar sistemas cerrados sin comparar alternativas conectables.' } },

    { id: 'e1', area: 'equipo', impact: 3, q: '¿Hay una persona responsable de automatización e IA?',
      o: ['Nadie', 'Alguien por iniciativa propia', 'Una persona con parte de su tiempo asignado', 'Un responsable con presupuesto y objetivos'],
      rec: { t: 'Nombra un responsable de automatización', d: 'Con 2-4 horas a la semana basta al principio. Sin dueño, los proyectos se quedan en pruebas sueltas y nadie mantiene lo que ya funciona.' } },
    { id: 'e2', area: 'equipo', impact: 2, q: '¿Cómo reacciona el equipo ante cambios de herramientas?',
      o: ['Con resistencia fuerte', 'Lo tolera, pero tarda mucho', 'Lo adopta si hay formación', 'Propone mejoras por su cuenta'],
      rec: { t: 'Implica al equipo antes de implantar', d: 'Pregunta qué tareas odia hacer cada persona y empieza por ahí. La adopción mejora cuando la primera automatización quita trabajo pesado en vez de añadir control.' } },
    { id: 'e3', area: 'equipo', impact: 2, q: '¿Hay normas sobre qué datos se pueden meter en una herramienta de IA?',
      o: ['Ninguna', 'Acuerdos verbales', 'Una política escrita', 'Política escrita, formación y revisión periódica (RGPD)'],
      rec: { t: 'Escribe una política de uso de IA de una página', d: 'Define qué datos de clientes no se pegan en herramientas externas y qué proveedores están aprobados. Es un requisito práctico del RGPD antes de usar IA con datos personales.' } },

    { id: 'm1', area: 'marketing', impact: 2, q: '¿Mides de dónde vienen tus clientes?',
      o: ['No', 'Preguntamos a veces', 'Analytics y CRM parcialmente', 'Atribución por canal hasta la venta'],
      rec: { t: 'Registra el origen de cada lead en el CRM', d: 'Un campo obligatorio de origen y etiquetas UTM en tus campañas. Sin él no sabes qué canal merece más inversión.' } },
    { id: 'm2', area: 'marketing', impact: 2, q: '¿Cuánto del seguimiento comercial es automático?',
      o: ['Todo es manual', 'Usamos plantillas de correo', 'Hay secuencias para leads nuevos', 'Secuencias segmentadas y reactivación'],
      rec: { t: 'Automatiza la primera respuesta y el seguimiento a 3 y 7 días', d: 'Una secuencia corta para leads nuevos recupera consultas que hoy se enfrían. Es una automatización sencilla con retorno rápido.' } },
    { id: 'm3', area: 'marketing', impact: 1, q: '¿Publicas contenido con un sistema?',
      o: ['Cuando hay tiempo', 'Hay calendario pero no se mide', 'Calendario y métricas', 'Sistema con SEO/GEO, medición y reutilización'],
      rec: { t: 'Crea un calendario de contenido con métricas', d: 'Un tema al mes por servicio, medido en Search Console. Los buscadores y los asistentes de IA citan sitios con contenido específico y constante.' } }
  ];

  var LEVELS = [
    { min: 0, name: 'Inicial', text: 'La IA todavía no tiene dónde apoyarse: lo urgente es ordenar procesos y datos.' },
    { min: 20, name: 'Explorando', text: 'Hay intentos aislados. Falta base para que escalen.' },
    { min: 40, name: 'Estructurado', text: 'Lo básico está ordenado. Toca elegir un primer proyecto con retorno medible.' },
    { min: 60, name: 'Integrado', text: 'Ya automatizas con criterio. El siguiente salto es conectar flujos y medir resultados.' },
    { min: 80, name: 'Escalable', text: 'Puedes desplegar agentes y automatizaciones avanzadas con supervisión.' }
  ];

  function levelIndex(score) { var i = 0; LEVELS.forEach(function (l, k) { if (score >= l.min) i = k; }); return i; }

  /* answers: { qid: 0..3 | null }  (null = "No lo sé", puntúa 0 y se marca) */
  function evaluate(answers) {
    var areas = {}, unknown = 0, answered = 0;
    AREAS.forEach(function (a) { areas[a.id] = { sum: 0, max: 0, score: 0 }; });
    Q.forEach(function (q) {
      var v = answers[q.id];
      if (v === undefined) return;
      answered++;
      if (v === null) unknown++;
      areas[q.area].sum += v === null ? 0 : v;
      areas[q.area].max += 3;
    });
    var wsum = 0, wtot = 0;
    AREAS.forEach(function (a) {
      var r = areas[a.id];
      r.score = r.max ? Math.round(r.sum / r.max * 100) : 0;
      if (r.max) { wsum += r.score * a.weight; wtot += a.weight; }
    });
    var raw = wtot ? Math.round(wsum / wtot) : 0;
    var idx = levelIndex(raw), cap = null;
    /* Regla de cimientos: con procesos o datos flojos, el nivel no pasa de "Estructurado". */
    var weakBase = ['procesos', 'datos'].filter(function (id) { return areas[id].max && areas[id].score < 40; });
    if (weakBase.length && idx > 2) { idx = 2; cap = weakBase; }
    return { areas: areas, score: raw, level: LEVELS[idx], levelIdx: idx, cap: cap, unknown: unknown, answered: answered, recs: recommend(answers) };
  }

  var ORDER = { procesos: 0, datos: 1, herramientas: 2, equipo: 3, marketing: 4 };
  /* Prioridad = hueco (3 - respuesta) × impacto. Máx. 2 por área; desempate: cimientos primero. */
  function recommend(answers) {
    var items = Q.filter(function (q) { return answers[q.id] !== undefined; }).map(function (q) {
      var v = answers[q.id] === null ? 0 : answers[q.id];
      return { q: q, gap: 3 - v, pr: (3 - v) * q.impact };
    }).filter(function (x) { return x.gap >= 1; });
    items.sort(function (a, b) { return b.pr - a.pr || ORDER[a.q.area] - ORDER[b.q.area]; });
    var out = [], per = {};
    items.forEach(function (x) {
      if (out.length >= 3) return;
      if ((per[x.q.area] || 0) >= 2) return;
      per[x.q.area] = (per[x.q.area] || 0) + 1;
      out.push({ id: x.q.id, area: x.q.area, priority: x.pr, title: x.q.rec.t, text: x.q.rec.d });
    });
    return out;
  }

  var api = { AREAS: AREAS, QUESTIONS: Q, LEVELS: LEVELS, evaluate: evaluate, recommend: recommend };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ArchonMadurez = api;
  if (typeof document === 'undefined') return;

  /* ---------- UI ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var answers = {}, step = 0, started = false;
  var AREA_NAME = {}; AREAS.forEach(function (a) { AREA_NAME[a.id] = a.name; });
  var lastSummary = '';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(name, params) { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) {} }

  function showQuestion() {
    var q = Q[step], sel = answers[q.id];
    $('mt-intro').hidden = true; $('mt-result').hidden = true; $('mt-quiz').hidden = false;
    $('mt-bar').style.width = Math.round(step / Q.length * 100) + '%';
    $('mt-count').textContent = 'Pregunta ' + (step + 1) + ' de ' + Q.length + ' · ' + AREA_NAME[q.area];
    $('mt-q').textContent = q.q;
    $('mt-opts').innerHTML = q.o.map(function (t, i) {
      return '<button type="button" class="mt-opt' + (sel === i ? ' is-sel' : '') + '" data-v="' + i + '" aria-pressed="' + (sel === i) + '"><b>' + esc(t) + '</b></button>';
    }).join('') + '<button type="button" class="mt-opt mt-skip' + (sel === null ? ' is-sel' : '') + '" data-v="skip" aria-pressed="' + (sel === null) + '"><b>No lo sé</b><small>Cuenta como 0 y te lo marcamos en el resultado</small></button>';
    $('mt-back').hidden = step === 0;
    var h = $('mt-q'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
  }

  function choose(v) {
    var q = Q[step];
    answers[q.id] = v === 'skip' ? null : parseInt(v, 10);
    if (step === 0 && !started) { started = true; track('madurez_ia_start'); }
    if (step < Q.length - 1) { step++; showQuestion(); } else { showResult(); }
  }

  function showResult() {
    var r = evaluate(answers);
    $('mt-quiz').hidden = true; $('mt-result').hidden = false; $('mt-bar').style.width = '100%';
    $('mt-score').textContent = r.score;
    $('mt-level').textContent = r.level.name;
    var note = r.level.text;
    if (r.cap) note += ' Nivel limitado por ' + r.cap.map(function (id) { return AREA_NAME[id].toLowerCase(); }).join(' y ') + ' (por debajo de 40): sin esa base, subir de nivel no tiene sentido todavía.';
    $('mt-level-text').textContent = note;
    $('mt-areas').innerHTML = AREAS.map(function (a) {
      var s = r.areas[a.id].score;
      return '<div class="mt-area"><div class="mt-area-h"><span>' + a.name + '</span><strong>' + s + '</strong></div><div class="mt-meter" role="img" aria-label="' + a.name + ': ' + s + ' de 100"><i style="width:' + s + '%"></i></div><small>' + a.hint + '</small></div>';
    }).join('');
    $('mt-recs').innerHTML = r.recs.length ? r.recs.map(function (x, i) {
      return '<li><span class="mt-n">' + (i + 1) + '</span><div><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p><small>' + AREA_NAME[x.area] + '</small></div></li>';
    }).join('') : '<li><div><h3>Mantén lo que tienes y escala</h3><p>No hay huecos claros. El siguiente paso es desplegar agentes con supervisión humana sobre tus procesos más caros.</p></div></li>';
    $('mt-unknown').textContent = r.unknown ? 'Respondiste "No lo sé" en ' + r.unknown + ' pregunta' + (r.unknown === 1 ? '' : 's') + '. Medir eso ya es una mejora: te la hemos contado como 0.' : '';
    lastSummary = 'Test de madurez en IA (archonconsultancies.com/herramientas/test-madurez-ia-empresa)\n' +
      'Puntuación: ' + r.score + '/100 · Nivel: ' + r.level.name + '\n' +
      AREAS.map(function (a) { return a.name + ': ' + r.areas[a.id].score + '/100'; }).join(' · ') + '\n' +
      'Prioridades:\n' + r.recs.map(function (x, i) { return (i + 1) + '. ' + x.title; }).join('\n');
    track('madurez_ia_complete', { score: r.score, level: r.level.name });
    var h = $('mt-result-h'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
  }

  function restart() {
    answers = {}; step = 0; started = false;
    $('mt-result').hidden = true; $('mt-quiz').hidden = true; $('mt-intro').hidden = false; $('mt-bar').style.width = '0%';
    $('mt-start').focus({ preventScroll: true });
  }

  function init() {
    $('mt-start').addEventListener('click', function () { step = 0; showQuestion(); });
    $('mt-opts').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.mt-opt') : null;
      if (b) choose(b.getAttribute('data-v'));
    });
    $('mt-back').addEventListener('click', function () { if (step > 0) { step--; showQuestion(); } });
    $('mt-redo').addEventListener('click', restart);
    $('mt-edit').addEventListener('click', function () { step = Q.length - 1; showQuestion(); });
    $('mt-copy').addEventListener('click', function () {
      var done = function () { $('mt-copy').textContent = 'Resumen copiado'; setTimeout(function () { $('mt-copy').textContent = 'Copiar resumen'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastSummary).then(done, function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
