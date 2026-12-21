import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Run the exact snippet published in the guide, not a second copy.
const article = readFileSync(new URL('../blog/automatizar-conciliacion-bancaria-n8n.html', import.meta.url), 'utf8');
const snippet = article.match(/<pre class="code"><code>([\s\S]*?)<\/code><\/pre>/)?.[1];
assert.ok(snippet, 'the guide must contain its code example');
const source = snippet.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const conciliar = new Function(source + '\nreturn conciliar')();

const f = (id, imp, cli = 'Talleres Ebro', clienteId = 'ebro') =>
  ({id, cli, clienteId, imp, vence: '2026-12-20'});
const m = (concepto, imp) => ({concepto, imp, fecha: '2026-12-20'});
const facturas = (mov, abiertas) => conciliar(mov, abiertas).facturas;

test('reproduce las seis filas del artículo sin reutilizar facturas', () => {
  let abiertas = [
    f('F-2026-0412', 121000), f('F-2026-0413', 48400), f('F-2026-0414', 48400),
    f('F-2026-0415', 30250), f('F-2026-0416', 72600), f('F-2026-0417', 78650),
    f('F-2026-0418', 242000)
  ];
  const datos = [
    [m('Transferencia F-2026-0412.', 121000), 'R1 importe+referencia', ['F-2026-0412']],
    [m('Transferencia Talleres Ebro', 48400), 'EXCEPCIÓN', /varias facturas/],
    [m('ABONO TALLERES ÉBRO', 30250), 'R2 importe+nombre+fecha', ['F-2026-0415']],
    [m('Transferencia Talleres Ebro', 151250), 'R3 pago agrupado', ['F-2026-0416', 'F-2026-0417']],
    [m('Transferencia Talleres Ebro', 241500), 'EXCEPCIÓN', /5\.00 € con F-2026-0418/],
    [m('Recibo de un seguro', 7990), 'EXCEPCIÓN', /sin factura candidata/]
  ];
  for (const [mov, regla, detalle] of datos) {
    const resultado = conciliar(mov, abiertas);
    assert.equal(resultado.regla, regla);
    if (Array.isArray(detalle)) {
      assert.deepEqual(resultado.facturas, detalle);
      abiertas = abiertas.filter(x => !resultado.facturas.includes(x.id));
    } else assert.match(resultado.motivo, detalle);
  }
  assert.equal(conciliar(datos[0][0], abiertas).regla, 'EXCEPCIÓN');
});

test('FAC-120 no concilia FAC-12 ni cae a la regla de nombre', () => {
  const abierta = f('FAC-12', 10000);
  assert.match(conciliar(m('Talleres Ebro FAC-120', 10000), [abierta]).motivo, /referencia no reconocida/);
  assert.deepEqual(facturas(m('Transferencia (fac-12).', 10000), [abierta]), ['FAC-12']);
  assert.match(conciliar(m('Talleres Ebro FAC-12/1', 10000), [abierta]).motivo, /referencia no reconocida/);
});

test('dos referencias explícitas no bajan a R2, aunque R2 tenga una candidata', () => {
  const abiertas = [f('FAC-12', 10000), f('FAC-13', 10000, 'Talleres Sur', 'sur')];
  assert.match(conciliar(m('Talleres Ebro FAC-12 FAC-13', 10000), abiertas).motivo, /varias referencias/);
});

test('una referencia válida con un importe incorrecto no baja a R2', () => {
  const abiertas = [f('FAC-12', 9000), f('FAC-13', 10000)];
  assert.match(conciliar(m('Talleres Ebro FAC-12', 10000), abiertas).motivo, /importe no coincide/);
});

test('un pago de Talleres Ebro no suma facturas de Talleres Sur', () => {
  const abiertas = [f('FAC-12', 10000), f('FAC-13', 20000, 'Talleres Sur', 'sur')];
  assert.equal(conciliar(m('Talleres Ebro', 30000), abiertas).regla, 'EXCEPCIÓN');
});

test('un nombre compartido por dos IDs no autoriza R2, ni R3', () => {
  const abiertas = [f('FAC-12', 10000), f('FAC-13', 20000, 'Talleres Ebro', 'otro')];
  assert.match(conciliar(m('Talleres Ebro', 10000), abiertas).motivo, /cliente sin identificar/);
  assert.match(conciliar(m('Talleres Ebro', 30000), abiertas).motivo, /cliente sin identificar/);
});

test('un nombre parcial o un cliente sin ID no se concilian', () => {
  assert.equal(conciliar(m('Nuevo Talleres Ebroso', 10000), [f('FAC-12', 10000)]).regla, 'EXCEPCIÓN');
  assert.match(conciliar(m('Talleres Ebro', 10000), [f('FAC-12', 10000, 'Talleres Ebro', '')]).motivo, /cliente sin identificar/);
});

test('dos combinaciones válidas se mandan a revisión', () => {
  const abiertas = [f('FAC-12', 100), f('FAC-13', 200), f('FAC-14', 50), f('FAC-15', 250)];
  assert.match(conciliar(m('Talleres Ebro', 300), abiertas).motivo, /varias combinaciones/);
});

test('R3 funciona con 31 facturas y exige revisión más allá del límite', () => {
  const abiertas = [f('FAC-12', 100), f('FAC-13', 200),
    ...Array.from({length: 29}, (_, i) => f('FAC-' + (20 + i), 1000 + i))];
  assert.deepEqual(facturas(m('Talleres Ebro', 300), abiertas), ['FAC-12', 'FAC-13']);
  const extra = Array.from({length: 10}, (_, i) => f('FAC-' + (60 + i), 5000 + i));
  assert.match(conciliar(m('Talleres Ebro', 300), [...abiertas, ...extra]).motivo, /más de 40/);
});
