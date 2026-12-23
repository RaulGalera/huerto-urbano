import { epocaSiembra } from './clima';
import { claveDeCultivo, infoCultivo, sumarDias } from './cultivos';
import { nivel } from './estilos';
import { claveCultivo, nombreSiembra, verFecha } from './util';
import { t } from './idioma';

const DIAS_AVISO = 60;

export function epocaDe(semilla, fecha, zona) {
  const info = infoCultivo(semilla.cultivo || '');
  return info ? epocaSiembra(info, fecha, zona) : null;
}

export function agotada(semilla) {
  return semilla.cantidad !== undefined && semilla.cantidad !== '' && Number(semilla.cantidad) === 0;
}

export function caducada(semilla, fecha) {
  return Boolean(semilla.caducidad) && semilla.caducidad < fecha;
}

export function sirve(semilla, fecha) {
  return !agotada(semilla) && !caducada(semilla, fecha);
}

export function estadoSemilla(semilla, fecha, zona) {
  if (agotada(semilla)) return 'agotada';
  if (caducada(semilla, fecha)) return 'caducada';
  if (semilla.caducidad && semilla.caducidad <= sumarDias(fecha, DIAS_AVISO)) return 'pronto';
  const epoca = epocaDe(semilla, fecha, zona);
  return epoca && epoca.enEpoca ? 'sembrar' : null;
}

export function verEstado(estado) {
  const textos = {
    agotada: { texto: t('No quedan'), ...nivel('aviso') },
    caducada: { texto: t('Caducada'), ...nivel('mal') },
    pronto: { texto: t('Caduca pronto'), ...nivel('aviso') },
    sembrar: { texto: t('Siembra ahora'), ...nivel('bien') },
  };
  return textos[estado] || null;
}

export function textoEpoca(semilla, fecha, zona) {
  const epoca = epocaDe(semilla, fecha, zona);
  if (!epoca || !epoca.enEpoca) return '';
  if (epoca.todoElAnio) return t('Se puede sembrar todo el año');
  return t('Se puede sembrar hasta el') + ' ' + verFecha(epoca.hasta);
}

export function ordenarSemillas(semillas, fecha, zona) {
  const puesto = { pronto: 0, sembrar: 1, null: 2, caducada: 3, agotada: 4 };
  const valor = (s) => puesto[estadoSemilla(s, fecha, zona)];
  return [...semillas].sort((a, b) => valor(a) - valor(b) || nombreSiembra(a).localeCompare(nombreSiembra(b)));
}

export function sobresPara(semillas, { cultivo, variedad }, fecha) {
  const clave = claveDeCultivo(cultivo || '') || claveCultivo(cultivo);
  if (!clave) return [];
  return semillas.filter(
    (s) =>
      Number(s.cantidad) > 0 &&
      sirve(s, fecha) &&
      (claveDeCultivo(s.cultivo) || claveCultivo(s.cultivo)) === clave &&
      (!claveCultivo(variedad) || claveCultivo(s.variedad) === claveCultivo(variedad)),
  );
}

export function sobreUnico(semillas, siembra, fecha) {
  const sobres = sobresPara(semillas, siembra, fecha);
  return sobres.length === 1 ? sobres[0].id : '';
}

export function gastar(semilla, siembra) {
  const quedan = Number(semilla.cantidad) || 0;
  const usadas = Number(siembra.cantidad) || 0;
  if (!quedan || !usadas) return null;
  return { ...semilla, cantidad: Math.max(0, quedan - usadas) };
}
