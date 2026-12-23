const ESPERA_MAXIMA = 15000;

export async function pedirJson(url, error) {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), ESPERA_MAXIMA);
  try {
    const r = await fetch(url, { signal: corte.signal });
    if (!r.ok) throw new Error(error);
    return await r.json();
  } catch {
    throw new Error(error);
  } finally {
    clearTimeout(reloj);
  }
}
