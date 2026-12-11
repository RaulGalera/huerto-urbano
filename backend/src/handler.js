import {
  AdminAddUserToGroupCommand,
  AdminDeleteUserCommand,
  AdminRemoveUserFromGroupCommand,
  CognitoIdentityProviderClient,
} from '@aws-sdk/client-cognito-identity-provider';
import { randomUUID } from 'node:crypto';
import { almacenAws } from './conexion-dynamo.js';
import { responder } from './api.js';

const cognito = new CognitoIdentityProviderClient({});
const UserPoolId = process.env.USER_POOL_ID;
const almacen = almacenAws(process.env.TABLA);

const cuentas = {
  async borrar(Username) {
    try {
      await cognito.send(new AdminDeleteUserCommand({ UserPoolId, Username }));
    } catch (e) {
      if (e.name !== 'UserNotFoundException') throw e;
    }
  },
  async cambiarRol(Username, rol) {
    const Comando = rol === 'admin' ? AdminAddUserToGroupCommand : AdminRemoveUserFromGroupCommand;
    await cognito.send(new Comando({ UserPoolId, Username, GroupName: 'admin' }));
  },
};

export function nuevoId() {
  return randomUUID().replace(/-/g, '').slice(0, 20);
}

export async function handler(evento) {
  return responder(evento, {
    almacen,
    cuentas,
    nuevoId,
    ahora: () => new Date().toISOString(),
    cognito: { region: process.env.AWS_REGION, cliente: process.env.CLIENTE_ID },
    claveIot: process.env.CLAVE_IOT,
    pedir: (url, opciones) => fetch(url, opciones),
  });
}
