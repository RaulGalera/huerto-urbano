import qrcode from 'qrcode-generator';

const MARGEN = 4;

export function matrizQr(texto) {
  const qr = qrcode(0, 'M');
  qr.addData(texto);
  qr.make();
  const lado = qr.getModuleCount();
  return Array.from({ length: lado }, (_, f) => Array.from({ length: lado }, (__, c) => qr.isDark(f, c)));
}

const trazos = new Map();

export function trazoQr(texto) {
  if (!trazos.has(texto)) trazos.set(texto, calcularTrazo(texto));
  return trazos.get(texto);
}

function calcularTrazo(texto) {
  const matriz = matrizQr(texto);
  const partes = matriz.flatMap((fila, f) =>
    fila.map((negro, c) => (negro ? 'M' + (c + MARGEN) + ' ' + (f + MARGEN) + 'h1v1h-1z' : '')).filter(Boolean),
  );
  return { lado: matriz.length + MARGEN * 2, trazo: partes.join('') };
}

export function svgQr(texto) {
  const { lado, trazo } = trazoQr(texto);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    lado +
    ' ' +
    lado +
    '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><path fill="#000000" d="' +
    trazo +
    '"/></svg>'
  );
}
