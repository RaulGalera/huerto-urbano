import { isDeepStrictEqual } from 'node:util';

export function crearAlmacenMemoria() {
  const filas = new Map();
  const clave = (pk, sk) => pk + '|' + sk;

  return {
    async leer(pk, sk) {
      const f = filas.get(clave(pk, sk));
      return f ? structuredClone(f.datos) : null;
    },
    async leerTodo(pk) {
      return [...filas.values()].filter((f) => f.pk === pk).map((f) => ({ sk: f.sk, datos: structuredClone(f.datos) }));
    },
    async contar(pk) {
      return [...filas.values()].filter((f) => f.pk === pk).length;
    },
    async escribir(pk, sk, datos) {
      filas.set(clave(pk, sk), { pk, sk, datos: structuredClone(datos) });
    },
    async escribirSiSigue(pk, sk, datos) {
      const f = filas.get(clave(pk, sk));
      if (!f || f.datos.creado !== datos.creado) return false;
      filas.set(clave(pk, sk), { pk, sk, datos: structuredClone(datos) });
      return true;
    },
    async escribirSiIgual(pk, sk, datos, antes) {
      const f = filas.get(clave(pk, sk));
      if (!f || !isDeepStrictEqual(f.datos, antes)) return false;
      filas.set(clave(pk, sk), { pk, sk, datos: structuredClone(datos) });
      return true;
    },
    async borrar(pk, sk) {
      filas.delete(clave(pk, sk));
    },
    async escribirVarios(pk, lista) {
      lista.forEach((x) => filas.set(clave(pk, x.sk), { pk, sk: x.sk, datos: structuredClone(x.datos) }));
    },
    async borrarVarios(pk, sks) {
      sks.forEach((sk) => filas.delete(clave(pk, sk)));
    },
    async leerTodasLasFilas() {
      return [...filas.values()]
        .filter((f) => f.pk.startsWith('U#'))
        .map((f) => ({ pk: f.pk, sk: f.sk, datos: structuredClone(f.datos) }));
    },
    async leerConSk(sk) {
      return [...filas.values()].filter((f) => f.sk === sk).map((f) => ({ pk: f.pk, datos: structuredClone(f.datos) }));
    },
    async leerPerfiles() {
      return this.leerConSk('PERFIL');
    },
  };
}
