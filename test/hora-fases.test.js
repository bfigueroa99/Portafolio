import assert from 'node:assert/strict';
import test from 'node:test';

// La máquina que corre las pruebas está en otra zona (ni UTC ni Santiago): así un error que
// use la hora local del visitante en vez de la de Santiago o la UTC no pasa. Va antes de
// importar hora.js, porque sus formateadores se crean al importarlo.
process.env.TZ = 'Asia/Tokyo';
const { diaSantiago, faseSolar, fechaLargaSantiago, fechaSantiago, horaSantiago } = await import('../src/hora.js');

const en = (iso) => new Date(iso);

// Las fases de un día entero, cada 5 minutos, sin repetir las seguidas.
function recorrido(desdeIso) {
  const desde = Date.parse(desdeIso);
  const fases = [];
  for (let m = 0; m < 24 * 60; m += 5) {
    const f = faseSolar(new Date(desde + m * 60000)).fase;
    if (fases[fases.length - 1] !== f) fases.push(f);
  }
  return fases;
}

const minutosDeLuz = (desdeIso) => {
  const desde = Date.parse(desdeIso);
  let n = 0;
  for (let m = 0; m < 24 * 60; m++) if (faseSolar(new Date(desde + m * 60000)).fase !== 'noche') n++;
  return n;
};

test('un día pasa por las cuatro fases en orden, una vez cada una', () => {
  // Desde las 03:00 de Santiago (06:00 UTC en verano, 07:00 en invierno), en plena noche.
  assert.deepEqual(recorrido('2026-12-21T06:00:00Z'), ['noche', 'amanecer', 'dia', 'atardecer', 'noche']);
  assert.deepEqual(recorrido('2026-06-21T07:00:00Z'), ['noche', 'amanecer', 'dia', 'atardecer', 'noche']);
});

test('en el solsticio de diciembre la luz cambia a las horas del modelo', () => {
  for (const [iso, fase] of [
    ['2026-12-21T08:50:00Z', 'noche'], // 05:50 en Santiago
    ['2026-12-21T09:00:00Z', 'amanecer'], // 06:00
    ['2026-12-21T10:00:00Z', 'amanecer'], // 07:00: el amanecer dura un rato después de salir el sol
    ['2026-12-21T10:30:00Z', 'dia'], // 07:30
    ['2026-12-21T22:50:00Z', 'dia'], // 19:50
    ['2026-12-21T23:30:00Z', 'atardecer'], // 20:30
    ['2026-12-22T00:20:00Z', 'atardecer'], // 21:20
    ['2026-12-22T00:10:00Z', 'atardecer'], // 21:10: el arrebol sigue un rato después de la puesta
    ['2026-12-22T00:40:00Z', 'noche'], // 21:40
  ]) {
    assert.equal(faseSolar(en(iso)).fase, fase, iso);
  }
});

test('cerca del equinoccio de marzo el día dura unas 12 horas', () => {
  // Lejos de los solsticios el coseno de la estación cambia rápido: un desfase en la fecha se nota.
  for (const [iso, fase] of [
    ['2026-03-20T10:00:00Z', 'noche'], // 07:00 en Santiago (todavía con horario de verano)
    ['2026-03-20T10:30:00Z', 'amanecer'], // 07:30
    ['2026-03-20T23:15:00Z', 'atardecer'], // 20:15
    ['2026-03-20T23:30:00Z', 'noche'], // 20:30
  ]) {
    assert.equal(faseSolar(en(iso)).fase, fase, iso);
  }
});

test('en invierno amanece más tarde que en verano', () => {
  assert.equal(faseSolar(en('2026-06-21T11:00:00Z')).fase, 'noche'); // 07:00 en Santiago
  assert.equal(faseSolar(en('2026-06-21T12:00:00Z')).fase, 'amanecer'); // 08:00
});

test('al mediodía solar (16:43 UTC) el sol va justo a la mitad de su recorrido', () => {
  for (const iso of ['2026-12-21T16:43:00Z', '2026-06-21T16:43:00Z']) {
    assert.ok(Math.abs(faseSolar(en(iso)).avance - 0.5) < 1e-9, iso);
  }
});

test('en diciembre hay unas 4,5 horas más de luz que en junio', () => {
  const verano = minutosDeLuz('2026-12-21T06:00:00Z');
  const invierno = minutosDeLuz('2026-06-21T07:00:00Z');
  const diferencia = (verano - invierno) / 60;
  assert.ok(diferencia > 4 && diferencia < 5, `diferencia de ${diferencia.toFixed(2)} h`);
});

test('la hora es la de Santiago, con su horario de verano y de invierno', () => {
  assert.equal(horaSantiago(en('2026-12-22T11:00:00Z')), '08:00'); // UTC-3
  assert.equal(horaSantiago(en('2026-06-21T12:00:00Z')), '08:00'); // UTC-4
  assert.equal(horaSantiago(en('2026-12-22T02:00:00Z')), '23:00'); // 24 horas, sin a. m. ni p. m.
});

test('el día cambia a la medianoche de Santiago, no a la de UTC', () => {
  const casi = en('2026-01-01T02:59:00Z'); // 23:59 del 31 de diciembre en Santiago
  assert.deepEqual(diaSantiago(casi), { anio: 2025, mes: 11, dia: 31 });
  assert.equal(fechaSantiago(casi), 'mié 31 dic');
  assert.deepEqual(fechaLargaSantiago(casi), { diaSemana: 'miércoles', fecha: '31 de diciembre de 2025' });
  assert.deepEqual(diaSantiago(en('2026-01-01T03:00:00Z')), { anio: 2026, mes: 0, dia: 1 });
});
