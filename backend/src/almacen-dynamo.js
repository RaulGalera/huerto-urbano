const TAMANO_LOTE = 25;
const INTENTOS = 5;

export function crearAlmacenDynamo({ enviar, tabla, esperar = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  async function lote(peticiones) {
    for (let i = 0; i < peticiones.length; i += TAMANO_LOTE) {
      let pendientes = peticiones.slice(i, i + TAMANO_LOTE);
      for (let intento = 0; pendientes.length > 0; intento++) {
        if (intento === INTENTOS) throw new Error('DynamoDB no ha aceptado todas las escrituras');
        if (intento > 0) await esperar(100 * 2 ** intento);
        const r = await enviar('BatchWrite', { RequestItems: { [tabla]: pendientes } });
        pendientes = (r.UnprocessedItems && r.UnprocessedItems[tabla]) || [];
      }
    }
  }

  return {
    async leer(pk, sk) {
      const r = await enviar('Get', { TableName: tabla, Key: { pk, sk } });
      return r.Item ? r.Item.datos : null;
    },
    async leerTodo(pk) {
      const filas = [];
      let desde;
      do {
        const r = await enviar('Query', {
          TableName: tabla,
          KeyConditionExpression: 'pk = :pk',
          ExpressionAttributeValues: { ':pk': pk },
          ExclusiveStartKey: desde,
        });
        (r.Items || []).forEach((f) => filas.push({ sk: f.sk, datos: f.datos }));
        desde = r.LastEvaluatedKey;
      } while (desde);
      return filas;
    },
    async contar(pk) {
      let total = 0;
      let desde;
      do {
        const r = await enviar('Query', {
          TableName: tabla,
          KeyConditionExpression: 'pk = :pk',
          ExpressionAttributeValues: { ':pk': pk },
          Select: 'COUNT',
          ExclusiveStartKey: desde,
        });
        total += r.Count || 0;
        desde = r.LastEvaluatedKey;
      } while (desde);
      return total;
    },
    async escribir(pk, sk, datos, expira) {
      const item = expira === undefined ? { pk, sk, datos } : { pk, sk, datos, expira };
      await enviar('Put', { TableName: tabla, Item: item });
    },
    async borrar(pk, sk) {
      await enviar('Delete', { TableName: tabla, Key: { pk, sk } });
    },
    async escribirVarios(pk, lista) {
      await lote(lista.map((x) => ({ PutRequest: { Item: { pk, sk: x.sk, datos: x.datos } } })));
    },
    async borrarVarios(pk, sks) {
      await lote(sks.map((sk) => ({ DeleteRequest: { Key: { pk, sk } } })));
    },
    async leerTodasLasFilas() {
      const filas = [];
      let desde;
      do {
        const r = await enviar('Scan', {
          TableName: tabla,
          FilterExpression: 'begins_with(pk, :u)',
          ExpressionAttributeValues: { ':u': 'U#' },
          ExclusiveStartKey: desde,
        });
        (r.Items || []).forEach((f) => filas.push({ pk: f.pk, sk: f.sk, datos: f.datos }));
        desde = r.LastEvaluatedKey;
      } while (desde);
      return filas;
    },
    async leerConSk(sk) {
      const filas = [];
      let desde;
      do {
        const r = await enviar('Scan', {
          TableName: tabla,
          FilterExpression: 'sk = :sk',
          ExpressionAttributeValues: { ':sk': sk },
          ExclusiveStartKey: desde,
        });
        (r.Items || []).forEach((f) => filas.push({ pk: f.pk, datos: f.datos }));
        desde = r.LastEvaluatedKey;
      } while (desde);
      return filas;
    },
    async leerPerfiles() {
      return this.leerConSk('PERFIL');
    },
  };
}
