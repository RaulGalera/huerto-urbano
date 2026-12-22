const red = (n) => Math.round(n * 10) / 10;

export function hoja(x, y, angulo, largo, ancho) {
  const a = (angulo * Math.PI) / 180;
  const punto = (l, w) => red(x + l * Math.cos(a) - w * Math.sin(a)) + ' ' + red(y + l * Math.sin(a) + w * Math.cos(a));
  return (
    'M' +
    punto(0, 0) +
    ' Q' +
    punto(largo * 0.45, -ancho) +
    ' ' +
    punto(largo, 0) +
    ' Q' +
    punto(largo * 0.45, ancho) +
    ' ' +
    punto(0, 0) +
    ' Z'
  );
}

export function colina(ancho, alto, base, ondas) {
  const paso = ancho / ondas;
  let d = 'M0 ' + base;
  for (let i = 0; i < ondas; i++) {
    const y = i % 2 ? alto * 0.12 : -alto * 0.12;
    d += ' Q' + red(paso * (i + 0.5)) + ' ' + red(base + y * 2) + ' ' + red(paso * (i + 1)) + ' ' + base;
  }
  return d + ' V' + alto + ' H0 Z';
}
