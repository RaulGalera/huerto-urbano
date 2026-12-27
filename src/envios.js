import { conHuerto } from './compartir';
import { juntarGuardados, mandarCompatible } from './compatibilidad';
import { leerFotoLocal } from './fotos';
import { huellaDe } from './huella';
import { conCambios, conLoEditado, rutaDe } from './modelo';

const HA_CAMBIADO = 412;
const VECES = 4;

function conHuella(ruta, elemento) {
  return ruta + (ruta.includes('?') ? '&' : '?') + 'huella=' + huellaDe(elemento);
}

export function crearEnvios({ nube, huerto, almacen, fotoGuardada, alMandar }) {
  async function sinLaFoto({ cuerpo, ...op }) {
    const guardada = op.foto && (await fotoGuardada(op.foto));
    return guardada || !cuerpo ? op : { ...op, cuerpo };
  }

  async function conLaFoto(op) {
    if (!op.foto || op.cuerpo) return op;
    const datosFoto = await leerFotoLocal(op.foto);
    return datosFoto ? { ...op, cuerpo: { datos: datosFoto } } : null;
  }

  async function conLosAjustesDeOtros({ cambios, ...op }) {
    if (!cambios) return op;
    const { ajustes } = await nube.api('GET', '/yo/datos');
    return { ...op, cuerpo: conCambios(ajustes, cambios) };
  }

  async function conLoEditadoPorOtros(op) {
    if (!op.antes) return op;
    const { tipo, id } = rutaDe(op);
    const lista = await nube.api('GET', conHuerto('/' + tipo, huerto)).catch((e) => {
      if (e.estado === 404) return [];
      throw e;
    });
    const actual = Array.isArray(lista) && lista.find((x) => x.id === id);
    if (!actual) return op;
    const soloAqui = (await almacen.leerSinSubir())[tipo + '/' + id];
    return { ...op, actual, cuerpo: conLoEditado({ ...soloAqui, ...actual }, op) };
  }

  async function crearSiFalta(op) {
    try {
      await nube.api('POST', '/' + rutaDe(op).tipo, op.cuerpo);
    } catch (e) {
      if (e.estado !== 409) throw e;
    }
  }

  async function mandarLoUltimo(pendiente, veces = VECES) {
    const op = await conLaFoto(await conLoEditadoPorOtros(await conLosAjustesDeOtros(pendiente)));
    if (!op) return null;
    const ruta = op.actual && veces > 1 ? conHuella(op.ruta, op.actual) : op.ruta;
    try {
      return { op, nuevos: await mandarCompatible(nube, { ...op, ruta }) };
    } catch (e) {
      if (e.estado !== HA_CAMBIADO || veces === 1) throw e;
      return mandarLoUltimo(pendiente, veces - 1);
    }
  }

  async function mandar(pendiente) {
    if (pendiente.siFalta) {
      await crearSiFalta(pendiente);
      return;
    }
    const mandado = await mandarLoUltimo(pendiente);
    if (!mandado) return;
    const { op, nuevos } = mandado;
    if (Object.keys(nuevos).length) {
      await almacen.guardarSinSubir(juntarGuardados(await almacen.leerSinSubir(), nuevos));
    }
    await alMandar(op);
  }

  return { mandar, sinLaFoto };
}
