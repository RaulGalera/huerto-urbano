import { randomUUID } from 'node:crypto';
import { almacenAws } from './conexion-dynamo.js';
import { responder } from './api.js';
import { comprimir } from './comprimir.js';

const UserPoolId = process.env.USER_POOL_ID;
const almacen = almacenAws(process.env.TABLA);

let cliente;

async function mandarACognito(comando, entrada) {
  const sdk = await import('@aws-sdk/client-cognito-identity-provider');
  if (!cliente) cliente = new sdk.CognitoIdentityProviderClient({});
  await cliente.send(new sdk[comando]({ UserPoolId, ...entrada }));
}

const cuentas = {
  async borrar(Username) {
    try {
      await mandarACognito('AdminDeleteUserCommand', { Username });
    } catch (e) {
      if (e.name !== 'UserNotFoundException') throw e;
    }
  },
  async cambiarRol(Username, rol) {
    const comando = rol === 'admin' ? 'AdminAddUserToGroupCommand' : 'AdminRemoveUserFromGroupCommand';
    await mandarACognito(comando, { Username, GroupName: 'admin' });
  },
};

export function nuevoId() {
  return randomUUID().replace(/-/g, '').slice(0, 20);
}

export async function handler(evento) {
  const respuesta = await responder(evento, {
    almacen,
    cuentas,
    nuevoId,
    ahora: () => new Date().toISOString(),
    cognito: { region: process.env.AWS_REGION, cliente: process.env.CLIENTE_ID },
    claveIot: process.env.CLAVE_IOT,
    pedir: (url, opciones) => fetch(url, opciones),
  });
  return comprimir(evento, respuesta);
}
