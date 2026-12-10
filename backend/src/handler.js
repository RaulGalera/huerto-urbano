import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  BatchWriteCommand,
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  AdminAddUserToGroupCommand,
  AdminDeleteUserCommand,
  AdminRemoveUserFromGroupCommand,
  CognitoIdentityProviderClient,
} from '@aws-sdk/client-cognito-identity-provider';
import { randomUUID } from 'node:crypto';
import { crearAlmacenDynamo } from './almacen-dynamo.js';
import { responder } from './api.js';

const COMANDOS = {
  Get: GetCommand,
  Put: PutCommand,
  Delete: DeleteCommand,
  Query: QueryCommand,
  Scan: ScanCommand,
  BatchWrite: BatchWriteCommand,
};

const documentos = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});
const cognito = new CognitoIdentityProviderClient({});
const UserPoolId = process.env.USER_POOL_ID;

const almacen = crearAlmacenDynamo({
  tabla: process.env.TABLA,
  enviar: (nombre, entrada) => documentos.send(new COMANDOS[nombre](entrada)),
});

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

export async function handler(evento) {
  return responder(evento, {
    almacen,
    cuentas,
    nuevoId: () => randomUUID().replace(/-/g, '').slice(0, 20),
    ahora: () => new Date().toISOString(),
    cognito: { region: process.env.AWS_REGION, cliente: process.env.CLIENTE_ID },
  });
}
