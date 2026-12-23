import { enlaceParcela } from './enlaces';
import { escapar } from './informe';
import { t } from './idioma';
import { svgQr } from './qr';

const ESTILO =
  '@page{size:A4;margin:12mm}body{font-family:Arial,sans-serif;color:#1c2b22;margin:0}' +
  '.hoja{display:flex;flex-wrap:wrap;gap:6mm}' +
  '.etiqueta{box-sizing:border-box;width:88mm;height:58mm;border:1px dashed #7a847c;border-radius:4mm;padding:4mm;' +
  'display:flex;align-items:center;gap:4mm;page-break-inside:avoid;break-inside:avoid;overflow:hidden}' +
  '.qr{width:42mm;height:42mm;flex:none}.qr svg{width:100%;height:100%}' +
  'h2{font-size:15pt;margin:0 0 2mm;color:#2d6a4f;overflow-wrap:anywhere}p{font-size:9pt;margin:0 0 2mm}';

export function htmlEtiquetas(parcelas, base) {
  const etiquetas = parcelas
    .map(
      (p) =>
        '<div class="etiqueta"><div class="qr">' +
        svgQr(enlaceParcela(p.id, base)) +
        '</div><div><h2>' +
        escapar(p.nombre) +
        '</h2>' +
        (p.ubicacion ? '<p>' + escapar(p.ubicacion) + '</p>' : '') +
        '<p>' +
        escapar(t('Escanéame para ver qué hay plantado y apuntar el riego.')) +
        '</p></div></div>',
    )
    .join('');
  return (
    '<!doctype html><html><head><meta charset="utf-8"><title>' +
    escapar(t('Etiquetas de las parcelas')) +
    '</title><style>' +
    ESTILO +
    '</style></head><body><div class="hoja">' +
    etiquetas +
    '</div></body></html>'
  );
}
