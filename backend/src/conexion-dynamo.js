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
import { crearAlmacenDynamo } from './almacen-dynamo.js';

const COMANDOS = {
  Get: GetCommand,
  Put: PutCommand,
  Delete: DeleteCommand,
  Query: QueryCommand,
  Scan: ScanCommand,
  BatchWrite: BatchWriteCommand,
};

export function almacenAws(tabla) {
  const documentos = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
    marshallOptions: { removeUndefinedValues: true },
  });
  return crearAlmacenDynamo({ tabla, enviar: (nombre, entrada) => documentos.send(new COMANDOS[nombre](entrada)) });
}
