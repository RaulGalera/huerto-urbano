import { Platform } from 'react-native';
import { guardarPdf } from './guardarPdf';

export function nombrePdf(titulo, fecha) {
  const limpio = titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return (limpio || 'balance') + '-' + fecha + '.pdf';
}

function imprimirWeb(html) {
  const marco = document.createElement('iframe');
  marco.style.position = 'fixed';
  marco.style.width = '0';
  marco.style.height = '0';
  marco.style.border = '0';
  document.body.appendChild(marco);
  const doc = marco.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    marco.contentWindow.focus();
    marco.contentWindow.print();
    setTimeout(() => marco.remove(), 1000);
  }, 200);
}

export async function descargarPdf(html, nombre) {
  if (Platform.OS === 'web') {
    imprimirWeb(html);
    return 'web';
  }
  return guardarPdf(html, nombre);
}
