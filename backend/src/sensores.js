import { randomUUID } from 'node:crypto';
import { ciclo, IOT } from './iot.js';

const A_LA_VEZ = 10;
const TOPE = 30000;

export function crearHandler({ almacen, claveIot, pedir, ahora, nuevoId, registrar = console.error }) {
  return async () => {
    const conexiones = await almacen.leerConSk(IOT);
    const deps = { almacen, claveIot, pedir, ahora, nuevoId, tope: TOPE };
    let fallos = 0;
    let regadas = 0;
    const faltan = [...conexiones];

    async function trabajar() {
      while (faltan.length) {
        const { pk } = faltan.shift();
        try {
          const hecho = await ciclo(pk, deps);
          regadas += hecho.regadas.length;
        } catch (e) {
          fallos++;
          registrar('Error leyendo sensores: ' + (e && e.message));
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(A_LA_VEZ, faltan.length) }, trabajar));
    return { usuarios: conexiones.length, fallos, regadas };
  };
}

let real;

export async function handler(evento) {
  if (!real) {
    const { almacenAws } = await import('./conexion-dynamo.js');
    real = crearHandler({
      almacen: almacenAws(process.env.TABLA),
      claveIot: process.env.CLAVE_IOT,
      pedir: (url, opciones) => fetch(url, opciones),
      ahora: () => new Date().toISOString(),
      nuevoId: () => randomUUID().replace(/-/g, '').slice(0, 20),
    });
  }
  return real(evento);
}
