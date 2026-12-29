import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';

async function guardarEnLaApp(base64, nombre) {
  const carpeta = new Directory(Paths.document, 'informes');
  if (!carpeta.exists) carpeta.create();
  const destino = new File(carpeta, nombre);
  if (destino.exists) destino.delete();
  destino.create();
  await destino.write(base64, { encoding: 'base64' });
  return destino;
}

export async function guardarPdf(html, nombre) {
  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  const destino = await guardarEnLaApp(base64, nombre);
  try {
    await destino.preview();
    return 'abierto';
  } catch (e) {
    await Sharing.shareAsync(destino.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
    return 'compartido';
  }
}
