import { crearDatosEjemplo } from '../src/ejemplo';
import { sinRegar } from '../src/avisos';
import { claveCultivoCatalogo } from '../src/consejos';
import { leerPlano, parejas } from '../src/plano';

test('los datos de ejemplo no repiten riegos el mismo dia en la misma parcela', () => {
  const datos = crearDatosEjemplo('2026-11-26');
  const vistos = new Set();
  datos.riegos.forEach((r) => {
    const clave = r.parcelaId + r.fecha;
    expect(vistos.has(clave)).toBe(false);
    vistos.add(clave);
  });
});

test('en los datos de ejemplo solo una parcela necesita agua', () => {
  const datos = crearDatosEjemplo('2026-11-26');
  expect(sinRegar(datos, '2026-11-26').map((a) => a.parcela.nombre)).toEqual(['Bancal 2']);
});

test('el plano de ejemplo ensena lo que hay sembrado y sin vecinas que se lleven mal', () => {
  const datos = crearDatosEjemplo('2026-11-26');
  const actual = datos.temporadas[0].id;
  datos.parcelas.forEach((p) => {
    const plano = leerPlano(p);
    const sembrado = datos.siembras
      .filter((s) => s.parcelaId === p.id && s.temporadaId === actual)
      .map((s) => claveCultivoCatalogo(s.cultivo));
    const puesto = [...new Set(plano.celdas.filter(Boolean))];
    expect(plano).toBe(p.plano);
    expect(puesto.sort()).toEqual([...new Set(sembrado)].sort());
    expect(parejas(plano)).toEqual([]);
  });
});
