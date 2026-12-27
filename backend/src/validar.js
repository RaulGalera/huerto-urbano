import { Fallo } from './fallo.js';

export const TIPOS = ['temporadas', 'parcelas', 'siembras', 'riegos', 'cosechas', 'plagas', 'semillas'];

const ESQUEMAS = {
  temporadas: { nombre: ['texto', true], inicio: ['fecha', true], fin: ['fecha'], notas: ['largo'] },
  parcelas: {
    nombre: ['texto', true],
    metros: ['numero'],
    ubicacion: ['texto'],
    aireLibre: ['sino'],
    caudal: ['numero'],
    regadera: ['numero'],
    goteros: ['numero'],
    litrosGotero: ['numero'],
    goteoAuto: ['sino'],
    goteoMinutos: ['numero'],
    goteoDesde: ['fecha'],
    gastos: ['numero'],
    gastosCada: ['opcion', false, ['temporada', 'mes', 'anio', 'unico']],
    gastosFecha: ['fecha'],
    impuestos: ['numero'],
    sensor: ['dispositivo'],
    valvula: ['dispositivo'],
    humedadMin: ['porcentaje'],
    riegoMinutos: ['minutos'],
    riegoAuto: ['sino'],
    plano: ['plano'],
    fotos: ['fotos'],
    notas: ['largo'],
  },
  siembras: {
    cultivo: ['texto', true],
    variedad: ['texto'],
    parcelaId: ['id', true],
    temporadaId: ['id', true],
    fecha: ['fecha', true],
    origen: ['opcion', false, ['semilla', 'plantel']],
    cantidad: ['numero'],
    fotos: ['fotos'],
    notas: ['largo'],
  },
  riegos: {
    parcelaId: ['id', true],
    fecha: ['fecha', true],
    litros: ['numero'],
    metodo: ['texto'],
    minutos: ['numero'],
    regaderas: ['numero'],
    auto: ['sino'],
    notas: ['largo'],
  },
  cosechas: {
    siembraId: ['id', true],
    fecha: ['fecha', true],
    kilos: ['numero', true],
    destino: ['opcion', false, ['consumo', 'venta']],
    precioVenta: ['numero'],
    fotos: ['fotos'],
    notas: ['largo'],
  },
  plagas: {
    parcelaId: ['id', true],
    siembraId: ['id'],
    fecha: ['fecha', true],
    problema: ['texto', true],
    clase: ['opcion', false, ['plaga', 'enfermedad']],
    tratamiento: ['texto'],
    resultado: ['opcion', false, ['pendiente', 'bien', 'regular', 'mal']],
    notas: ['largo'],
  },
  semillas: {
    cultivo: ['texto', true],
    variedad: ['texto'],
    cantidad: ['numero'],
    caducidad: ['fecha'],
    notas: ['largo'],
  },
};

function tieneControl(texto) {
  for (const ch of texto) {
    const c = ch.charCodeAt(0);
    if ((c < 32 && c !== 9 && c !== 10 && c !== 13) || c === 127) return true;
  }
  return false;
}

const PATRONES_CODIGO = [
  /[<>{}`\\]/,
  { test: tieneControl },
  /\b(javascript|vbscript|data)\s*:/i,
  /\bon[a-z]+\s*=/i,
  /\$\(/,
  /^\s*[=@]/,
  /;\s*(drop|delete|insert|update|select|alter|truncate)\s/i,
  /'\s*or\s+'?\d+'?\s*=\s*'?\d+/i,
];

export function pareceCodigo(texto) {
  return typeof texto === 'string' && texto !== '' && PATRONES_CODIGO.some((p) => p.test(texto));
}

function sinCodigo(campo, texto) {
  if (pareceCodigo(texto)) throw new Fallo(400, campo + ' no puede llevar código ni símbolos como < > { }');
  return texto;
}

const MAX_ELEMENTOS = 5000;
const MAX_LADO_PLANO = 12;
export const MAX_FOTOS = 6;
export const MAX_FOTO = 350000;
const MAX_AJUSTES = 20000;

const RESERVADOS = ['__proto__', 'constructor', 'prototype'];
const MAX_NIVELES = 8;
const MINIMO = 0.000001;

export function esId(v) {
  return typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) && !RESERVADOS.includes(v);
}

export function esNombre(v) {
  return typeof v === 'string' && v.trim().length > 0 && v.trim().length <= 60 && !pareceCodigo(v);
}

function seGuarda(v, niveles = MAX_NIVELES) {
  if (typeof v === 'number') return v === 0 || (Math.abs(v) >= MINIMO && Math.abs(v) <= 1e15);
  if (v === null || typeof v !== 'object') return true;
  if (niveles === 0) return false;
  return Object.entries(v).every(([clave, x]) => !RESERVADOS.includes(clave) && seGuarda(x, niveles - 1));
}

function esFecha(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === v;
}

function vacio(v) {
  return v === undefined || v === null || v === '';
}

function valor(tipo, campo, v, opciones) {
  if (tipo === 'opcion') {
    if (!opciones.includes(v)) throw new Fallo(400, campo + ' tiene que ser ' + opciones.join(', '));
    return v;
  }
  if (tipo === 'texto' || tipo === 'largo') {
    if (typeof v !== 'string') throw new Fallo(400, campo + ' tiene que ser texto');
    const limpio = v.trim();
    if (limpio.length > (tipo === 'texto' ? 100 : 2000)) throw new Fallo(400, campo + ' es demasiado largo');
    return sinCodigo(campo, limpio);
  }
  if (tipo === 'fecha') {
    if (!esFecha(v)) throw new Fallo(400, campo + ' tiene que ser una fecha AAAA-MM-DD');
    return v;
  }
  if (tipo === 'numero') {
    if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 10000000 || !seGuarda(v))
      throw new Fallo(400, campo + ' tiene que ser un número positivo');
    return v;
  }
  if (tipo === 'id') {
    if (!esId(v)) throw new Fallo(400, campo + ' no es un id válido');
    return v;
  }
  if (tipo === 'dispositivo') {
    if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(v.trim()))
      throw new Fallo(400, campo + ' no es un id de dispositivo válido');
    return v.trim();
  }
  if (tipo === 'porcentaje') {
    if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100 || !seGuarda(v))
      throw new Fallo(400, campo + ' tiene que estar entre 0 y 100');
    return v;
  }
  if (tipo === 'minutos') {
    if (typeof v !== 'number' || !isFinite(v) || v < 1 || v > 120)
      throw new Fallo(400, campo + ' tiene que estar entre 1 y 120');
    return v;
  }
  if (tipo === 'plano') return validarPlano(campo, v);
  if (tipo === 'fotos') {
    if (!Array.isArray(v) || v.length > MAX_FOTOS || !v.every(esId) || new Set(v).size !== v.length)
      throw new Fallo(400, campo + ' tiene que ser una lista de hasta ' + MAX_FOTOS + ' ids');
    return v;
  }
  if (tipo === 'sino') {
    if (v !== 'si' && v !== 'no') throw new Fallo(400, campo + ' tiene que ser si o no');
    return v;
  }
  throw new Fallo(500, 'Tipo desconocido');
}

function esObjeto(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function esLado(n) {
  return Number.isInteger(n) && n >= 1 && n <= MAX_LADO_PLANO;
}

function validarPlano(campo, v) {
  const malo = new Fallo(400, campo + ' no es un plano válido');
  if (!esObjeto(v) || Object.keys(v).some((k) => !['filas', 'columnas', 'celdas'].includes(k))) throw malo;
  if (!esLado(v.filas) || !esLado(v.columnas)) throw malo;
  if (!Array.isArray(v.celdas) || v.celdas.length !== v.filas * v.columnas) throw malo;
  const celdas = v.celdas.map((c) => {
    if (typeof c !== 'string' || c.trim().length > 40 || pareceCodigo(c)) throw malo;
    return c.trim();
  });
  return { filas: v.filas, columnas: v.columnas, celdas };
}

export function validarElemento(tipo, cuerpo) {
  const esquema = Object.hasOwn(ESQUEMAS, tipo) ? ESQUEMAS[tipo] : null;
  if (!esquema) throw new Fallo(404, 'Ruta no encontrada');
  if (!esObjeto(cuerpo)) throw new Fallo(400, 'El cuerpo tiene que ser un objeto JSON');
  const limpio = {};
  Object.keys(cuerpo).forEach((campo) => {
    if (campo === 'id') return;
    if (!Object.hasOwn(esquema, campo)) throw new Fallo(400, 'Campo no permitido: ' + campo);
  });
  Object.keys(esquema).forEach((campo) => {
    const [tipoCampo, obligatorio, opciones] = esquema[campo];
    const v = cuerpo[campo];
    if (vacio(v)) {
      if (obligatorio) throw new Fallo(400, 'Falta ' + campo);
      return;
    }
    limpio[campo] = valor(tipoCampo, campo, v, opciones);
    if (obligatorio && limpio[campo] === '') throw new Fallo(400, 'Falta ' + campo);
  });
  if (tipo === 'temporadas' && limpio.fin && limpio.fin < limpio.inicio)
    throw new Fallo(400, 'La fecha de fin no puede ser anterior a la de inicio');
  return limpio;
}

const PERFIL = {
  nombre: esNombre,
  idioma: (v) => v === 'es' || v === 'en',
  tema: (v) => v === 'claro' || v === 'oscuro' || v === 'sistema',
  texto: (v) => v === 'normal' || v === 'grande' || v === 'enorme',
  modo: (v) => v === 'sencillo' || v === 'completo',
  avisos: (v) => typeof v === 'boolean',
  foto: (v) => v === '' || esId(v),
  bienvenida: (v) => typeof v === 'boolean',
  legal: (v) =>
    esObjeto(v) &&
    typeof v.version === 'string' &&
    /^\d{4}-\d{2}-\d{2}(\.\d{1,3})?$/.test(v.version) &&
    typeof v.fecha === 'string' &&
    /^\d{4}-\d{2}-\d{2}T[\d:.]{5,15}Z$/.test(v.fecha) &&
    Object.keys(v).length === 2,
};

export function validarPerfil(cuerpo) {
  if (!esObjeto(cuerpo)) throw new Fallo(400, 'El cuerpo tiene que ser un objeto JSON');
  const cambios = {};
  Object.keys(cuerpo).forEach((campo) => {
    if (!Object.hasOwn(PERFIL, campo)) throw new Fallo(400, 'Campo no permitido: ' + campo);
    if (!PERFIL[campo](cuerpo[campo])) throw new Fallo(400, 'Valor no válido en ' + campo);
    cambios[campo] = typeof cuerpo[campo] === 'string' ? cuerpo[campo].trim() : cuerpo[campo];
  });
  return cambios;
}

function tieneCodigo(v) {
  if (typeof v === 'string') return pareceCodigo(v);
  if (Array.isArray(v)) return v.some(tieneCodigo);
  if (esObjeto(v)) return Object.keys(v).some((k) => pareceCodigo(k) || tieneCodigo(v[k]));
  return false;
}

export function validarAjustes(cuerpo) {
  if (!esObjeto(cuerpo)) throw new Fallo(400, 'Los ajustes tienen que ser un objeto JSON');
  if (!seGuarda(cuerpo)) throw new Fallo(400, 'Los ajustes no son válidos');
  if (JSON.stringify(cuerpo).length > MAX_AJUSTES) throw new Fallo(413, 'Los ajustes son demasiado grandes');
  if (tieneCodigo(cuerpo)) throw new Fallo(400, 'Los ajustes no pueden llevar código');
  return cuerpo;
}

export function validarConfig(cuerpo) {
  if (!esObjeto(cuerpo)) throw new Fallo(400, 'La configuración tiene que ser un objeto JSON');
  if (!seGuarda(cuerpo)) throw new Fallo(400, 'La configuración no es válida');
  const limpio = {};
  Object.keys(cuerpo).forEach((campo) => {
    const v = cuerpo[campo];
    if (campo === 'precioAgua' || campo === 'impuestos') {
      if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 1000)
        throw new Fallo(400, 'Valor no válido en ' + campo);
    } else if (campo === 'versionPrecios') {
      if (!Number.isInteger(v) || v < 0) throw new Fallo(400, 'Valor no válido en versionPrecios');
    } else if (campo === 'precios') {
      if (!esObjeto(v) || Object.keys(v).length > 200) throw new Fallo(400, 'Valor no válido en precios');
      Object.keys(v).forEach((k) => {
        if (k.length > 40 || pareceCodigo(k) || typeof v[k] !== 'number' || !isFinite(v[k]) || v[k] < 0 || v[k] > 1000)
          throw new Fallo(400, 'Precio no válido: ' + k);
      });
    } else {
      throw new Fallo(400, 'Campo no permitido: ' + campo);
    }
    limpio[campo] = v;
  });
  return limpio;
}

export function validarImportacion(cuerpo) {
  if (!esObjeto(cuerpo)) throw new Fallo(400, 'El cuerpo tiene que ser un objeto JSON');
  const elementos = [];
  Object.keys(cuerpo).forEach((clave) => {
    if (clave !== 'ajustes' && !TIPOS.includes(clave)) throw new Fallo(400, 'Lista no permitida: ' + clave);
  });
  TIPOS.forEach((tipo) => {
    const lista = cuerpo[tipo] === undefined ? [] : cuerpo[tipo];
    if (!Array.isArray(lista)) throw new Fallo(400, tipo + ' tiene que ser una lista');
    const vistos = new Set();
    lista.forEach((x) => {
      if (!esObjeto(x) || !esId(x.id)) throw new Fallo(400, 'Hay un elemento sin id válido en ' + tipo);
      if (vistos.has(x.id)) throw new Fallo(400, 'Id repetido en ' + tipo + ': ' + x.id);
      vistos.add(x.id);
      elementos.push({ tipo, id: x.id, datos: { id: x.id, ...validarElemento(tipo, x) } });
    });
  });
  if (elementos.length > MAX_ELEMENTOS) throw new Fallo(413, 'Demasiados datos para importar de una vez');
  const ajustes = cuerpo.ajustes === undefined ? null : validarAjustes(cuerpo.ajustes);
  return { elementos, ajustes };
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const FIRMAS = new Map([
  ['jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff && b.at(-2) === 0xff && b.at(-1) === 0xd9],
  ['png', (b) => b.subarray(0, 8).equals(PNG) && b.toString('latin1', b.length - 8, b.length - 4) === 'IEND'],
  [
    'webp',
    (b) =>
      b.toString('latin1', 0, 4) === 'RIFF' &&
      b.toString('latin1', 8, 12) === 'WEBP' &&
      b.readUInt32LE(4) + 8 === b.length,
  ],
]);

const CODIGO_EN_FOTO = /<\s*(script|svg|html|iframe|object|embed|body|\?php)|<\?xml|javascript:/i;

export function validarFoto(cuerpo) {
  if (!esObjeto(cuerpo) || Object.keys(cuerpo).some((k) => k !== 'datos'))
    throw new Fallo(400, 'El cuerpo tiene que ser { datos }');
  const datos = cuerpo.datos;
  if (typeof datos !== 'string') throw new Fallo(400, 'Falta la foto');
  if (datos.length > MAX_FOTO) throw new Fallo(413, 'La foto es demasiado grande');
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(datos);
  if (!m || m[2].length % 4 !== 0) throw new Fallo(400, 'La foto tiene que ser JPEG, PNG o WebP en base64');
  const bytes = Buffer.from(m[2], 'base64');
  const firma = FIRMAS.get(m[1]);
  if (typeof firma !== 'function' || bytes.length < 12 || !firma(bytes))
    throw new Fallo(400, 'El archivo no es una imagen válida');
  if (CODIGO_EN_FOTO.test(bytes.toString('latin1'))) throw new Fallo(400, 'El archivo no es una imagen válida');
  return { datos };
}
