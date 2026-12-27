const TEXTOS = {
  parcelas: 'Una parcela es el sitio donde cultivas: un bancal, unas macetas o una mesa de cultivo.',
  temporadas: 'Una temporada junta lo que siembras en una época, como la primavera o el otoño.',
  siembras: 'Apunta lo que plantas y la app te dirá cuándo se puede cosechar.',
  riegos: 'Apunta cuándo riegas y la app te avisará cuando vuelva a tocar.',
  cosechas: 'Apunta lo que recoges y verás cuántos kilos da tu huerto.',
  plagas: 'Si ves bichos o manchas en una planta, apúntalo aquí junto con el remedio que uses.',
  semillas: 'Apunta los sobres que tienes en casa y sabrás cuáles puedes sembrar ya.',
};

export function textoVacio(tipo) {
  return TEXTOS[tipo] || 'Todavía no hay nada.';
}

const PARCELA = { va: 'parcelas', boton: 'Crear mi parcela' };
const TEMPORADA = { va: 'temporadas', boton: 'Crear la temporada' };
const SIEMBRA = { va: 'siembras', boton: 'Apuntar una siembra' };

export function loQueFalta(tipo, datos, temporadaSola = false) {
  const sinParcelas = datos.parcelas.length === 0;
  if (tipo === 'siembras') {
    if (sinParcelas) return { ...PARCELA, texto: 'Para sembrar, primero dinos dónde: crea tu parcela.' };
    if (datos.temporadas.length === 0 && !temporadaSola)
      return { ...TEMPORADA, texto: 'Ya casi está. Crea la temporada y podrás apuntar lo que siembras.' };
  }
  if (tipo === 'riegos' && sinParcelas)
    return { ...PARCELA, texto: 'Para apuntar un riego, primero crea la parcela que riegas.' };
  if (tipo === 'plagas' && sinParcelas)
    return { ...PARCELA, texto: 'Para apuntar una plaga, primero crea la parcela donde la has visto.' };
  if (tipo === 'cosechas' && sinParcelas)
    return { ...PARCELA, texto: 'Para apuntar una cosecha, primero crea tu parcela y luego lo que siembras en ella.' };
  if (tipo === 'cosechas' && datos.siembras.length === 0)
    return { ...SIEMBRA, texto: 'Para apuntar una cosecha, primero apunta lo que has sembrado.' };
  return null;
}
