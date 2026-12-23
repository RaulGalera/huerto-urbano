import { crearCola } from '../src/cola';
import { ErrorNube } from '../src/nube';

const put = (id, nombre = id) => ({ metodo: 'PUT', ruta: '/parcelas/' + id, cuerpo: { id, nombre } });

function preparar({ inicial = [], ...opciones } = {}) {
  const disco = { texto: JSON.stringify(inicial), lleno: false };
  const enviados = [];
  const red = { caida: false, espera: null };
  const nube = {
    async api(metodo, ruta, cuerpo) {
      if (red.espera) await red.espera;
      if (red.caida) throw new ErrorNube('No hay conexión con el servidor', 0);
      enviados.push([metodo, ruta, cuerpo]);
    },
  };
  const nueva = () =>
    crearCola({
      nube,
      leer: async () => JSON.parse(disco.texto),
      guardar: async (l) => {
        if (disco.lleno) throw new Error('lleno');
        disco.texto = JSON.stringify(l);
      },
      ...opciones,
    });
  return { disco, enviados, red, nueva, rutas: () => JSON.parse(disco.texto).map((o) => o.ruta) };
}

const respirar = () => new Promise((r) => setTimeout(r, 5));

let aviso;
beforeEach(() => {
  aviso = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => aviso.mockRestore());

test('un cambio queda guardado aunque el anterior siga esperando a la red', async () => {
  const p = preparar();
  p.red.espera = new Promise(() => {});
  const cola = p.nueva();
  cola.enviar(put('p1'));
  await respirar();
  cola.enviar(put('p2'));
  await respirar();
  expect(p.rutas()).toEqual(['/parcelas/p1', '/parcelas/p2']);
});

test('si falla el guardado una vez los cambios siguientes se mandan igual', async () => {
  const p = preparar();
  const cola = p.nueva();
  p.disco.lleno = true;
  await cola.enviar(put('p1'));
  p.disco.lleno = false;
  await cola.enviar(put('p2'));
  expect(p.enviados.map((e) => e[1])).toEqual(['/parcelas/p1', '/parcelas/p2']);
  expect(p.rutas()).toEqual([]);
});

test('lo que no cupo en el disco se guarda en cuanto hay sitio', async () => {
  const p = preparar();
  p.red.caida = true;
  const cola = p.nueva();
  p.disco.lleno = true;
  await cola.enviar(put('p1'));
  p.disco.lleno = false;
  await cola.enviar(put('p2'));
  expect(p.rutas()).toEqual(['/parcelas/p1', '/parcelas/p2']);
});

test('manda en orden lo que quedo de otra vez y luego lo nuevo', async () => {
  const p = preparar({ inicial: [put('viejo')] });
  await p.nueva().enviar(put('nuevo'));
  expect(p.enviados.map((e) => e[1])).toEqual(['/parcelas/viejo', '/parcelas/nuevo']);
  expect(p.rutas()).toEqual([]);
});

test('varios cambios seguidos de lo mismo se mandan una sola vez con el ultimo valor', async () => {
  const p = preparar();
  p.red.caida = true;
  const cola = p.nueva();
  await cola.enviar(put('p1', 'a'));
  await cola.enviar(put('p1', 'b'));
  await cola.enviar(put('p1', 'c'));
  p.red.caida = false;
  expect(await cola.vaciar()).toBe(true);
  expect(p.enviados).toEqual([['PUT', '/parcelas/p1', { id: 'p1', nombre: 'c' }]]);
});

test('no junta con el que ya se esta mandando', async () => {
  const p = preparar();
  let soltar;
  p.red.espera = new Promise((r) => (soltar = r));
  const cola = p.nueva();
  cola.enviar(put('p1', 'a'));
  await respirar();
  const fin = cola.enviar(put('p1', 'b'));
  soltar();
  await fin;
  expect(p.enviados.map((e) => e[2].nombre)).toEqual(['a', 'b']);
});

test('no junta si por medio hay otro cambio, para respetar el orden', async () => {
  const p = preparar();
  p.red.caida = true;
  const cola = p.nueva();
  await cola.enviar(put('p1', 'a'));
  await cola.enviar(put('p2'));
  await cola.enviar(put('p1', 'b'));
  expect(cola.pendientes().map((o) => o.ruta)).toEqual(['/parcelas/p1', '/parcelas/p2', '/parcelas/p1']);
});

test('dos pestañas no se pisan los cambios pendientes', async () => {
  const p = preparar();
  p.red.caida = true;
  const una = p.nueva();
  const otra = p.nueva();
  await una.enviar(put('p1'));
  await otra.enviar(put('p2'));
  expect(p.rutas().sort()).toEqual(['/parcelas/p1', '/parcelas/p2']);
  p.red.caida = false;
  await una.vaciar();
  expect(p.rutas()).toEqual(['/parcelas/p2']);
});

test('una cola guardada a medias no bloquea lo nuevo', async () => {
  const p = preparar();
  p.disco.texto = '[{"metodo":"PU';
  await p.nueva().enviar(put('p1'));
  expect(p.enviados).toHaveLength(1);
  expect(p.rutas()).toEqual([]);
});

test('grabar devuelve lo mandado desde entonces y lo que falta', async () => {
  const p = preparar();
  const cola = p.nueva();
  await cola.enviar(put('p0'));
  const grabacion = cola.grabar();
  await cola.enviar(put('p1'));
  p.red.caida = true;
  await cola.enviar(put('p2'));
  expect(grabacion.ver().map((o) => o.ruta)).toEqual(['/parcelas/p1', '/parcelas/p2']);
  await cola.enviar(put('p3'));
  expect(grabacion.ver()).toHaveLength(3);
  grabacion.cerrar();
});

test('si no se puede apartar un rechazo no se atasca el resto', async () => {
  const p = preparar({
    mandar: async (op) => {
      if (op.ruta === '/parcelas/malo') throw new ErrorNube('no', 400);
      p.enviados.push(op.ruta);
    },
    rechazar: async () => {
      throw new Error('lleno');
    },
  });
  const cola = p.nueva();
  await cola.enviar(put('malo'));
  await cola.enviar(put('bueno'));
  expect(p.enviados).toEqual(['/parcelas/bueno']);
});
