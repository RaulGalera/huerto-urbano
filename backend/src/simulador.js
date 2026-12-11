const HORA = 3600000;

function semilla(texto) {
  let h = 0;
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) % 1000;
  return h;
}

function redondear(n) {
  return Math.round(n * 10) / 10;
}

export function crearSimulador(conexion, ahora = () => Date.now()) {
  if (!conexion.demo) conexion.demo = {};
  const inicio = Date.parse(conexion.creado) || ahora();

  function ultimoRiego(parcela) {
    const guardado = Date.parse(conexion.demo[parcela.id]);
    return isNaN(guardado) ? inicio - 30 * HORA : guardado;
  }

  return {
    async probar() {},
    async leer(parcela) {
      const t = ahora();
      const s = semilla(parcela.sensor || parcela.id);
      const horas = Math.max(0, (t - ultimoRiego(parcela)) / HORA);
      const humedad = Math.min(90, Math.max(12, 82 - horas * 1.6 + 2 * Math.sin(t / (2 * HORA) + s)));
      const hora = new Date(t).getUTCHours();
      const temperatura = 17 + 7 * Math.sin(((hora - 9) / 24) * 2 * Math.PI) + (s % 3);
      return { humedad: redondear(humedad), temperatura: redondear(temperatura), bateria: 100 - (s % 20) };
    },
    async estadoValvula() {
      return null;
    },
    async abrir(parcela) {
      conexion.demo[parcela.id] = new Date(ahora()).toISOString();
      return false;
    },
    async cerrar() {},
  };
}
