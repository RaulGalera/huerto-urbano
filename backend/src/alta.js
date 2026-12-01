export async function handler(evento) {
  evento.response.autoConfirmUser = true;
  return evento;
}
