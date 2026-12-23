import { esNombre } from './validar.js';

const USUARIO = /^[A-Za-z0-9_.-]{3,20}$/;

function esAltaValida({ userName, request }) {
  const nombre = request && request.userAttributes && request.userAttributes.name;
  return USUARIO.test(userName) && (nombre === undefined || esNombre(nombre));
}

export async function handler(evento) {
  evento.response.autoConfirmUser = evento.triggerSource !== 'PreSignUp_SignUp' || esAltaValida(evento);
  return evento;
}
