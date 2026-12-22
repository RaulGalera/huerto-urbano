import { createHash } from 'node:crypto';

function huella(html, etiqueta) {
  const texto = html.split('<' + etiqueta + '>')[1].split('</' + etiqueta + '>')[0];
  return "'sha256-" + createHash('sha256').update(texto).digest('base64') + "'";
}

export function huellasDe(html) {
  return { estilo: huella(html, 'style'), codigo: huella(html, 'script') };
}

function escapar(texto) {
  return String(texto).replace(/[^a-zA-Z0-9_.-]/g, '');
}

export function paginaBorrar({ region, cliente }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Borrar cuenta - Huerto Urbano</title>
<style>
body { font-family: system-ui, sans-serif; background: #f4f7f2; color: #1d2b1d; margin: 0; padding: 24px 16px; }
main { max-width: 420px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,.1); }
h1 { font-size: 22px; margin-top: 0; color: #2e7d32; }
label { display: block; margin-top: 14px; font-weight: 600; }
input { width: 100%; box-sizing: border-box; padding: 10px; margin-top: 4px; border: 1px solid #b9c7b9; border-radius: 8px; font-size: 16px; }
button { margin-top: 20px; width: 100%; padding: 12px; background: #c62828; color: #fff; border: 0; border-radius: 8px; font-size: 16px; cursor: pointer; }
button:disabled { opacity: .6; }
p { line-height: 1.5; }
#aviso { margin-top: 16px; font-weight: 600; }
</style>
</head>
<body>
<main>
<h1>Borrar mi cuenta de Huerto Urbano</h1>
<p>Escribe tu usuario y tu contraseña. Se borrará tu cuenta y todos tus datos (temporadas, parcelas, siembras, riegos, cosechas, plagas y semillas). No se puede deshacer.</p>
<p lang="en">Enter your username and password to delete your account and all your data. This cannot be undone.</p>
<form id="formulario">
<label for="usuario">Usuario</label>
<input id="usuario" autocomplete="username" required>
<label for="contrasena">Contraseña</label>
<input id="contrasena" type="password" autocomplete="current-password" required>
<button id="boton" type="submit">Borrar mi cuenta</button>
</form>
<p id="aviso" role="status"></p>
</main>
<script>
const REGION = '${escapar(region)}';
const CLIENTE = '${escapar(cliente)}';
const aviso = document.getElementById('aviso');
const boton = document.getElementById('boton');
document.getElementById('formulario').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!confirm('Se borrará tu cuenta y todos tus datos. ¿Continuar?')) return;
  boton.disabled = true;
  aviso.style.color = '#1d2b1d';
  aviso.textContent = 'Borrando...';
  try {
    const r = await fetch('https://cognito-idp.' + REGION + '.amazonaws.com/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-amz-json-1.1', 'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth' },
      body: JSON.stringify({ ClientId: CLIENTE, AuthFlow: 'USER_PASSWORD_AUTH', AuthParameters: { USERNAME: document.getElementById('usuario').value.trim(), PASSWORD: document.getElementById('contrasena').value } }),
    });
    if (!r.ok) throw new Error('Usuario o contraseña incorrectos');
    const token = (await r.json()).AuthenticationResult.IdToken;
    const b = await fetch('yo', { method: 'DELETE', headers: { Authorization: token } });
    if (b.status !== 204) throw new Error(((await b.json().catch(() => ({}))).error) || 'No se ha podido borrar la cuenta');
    document.getElementById('formulario').remove();
    aviso.style.color = '#2e7d32';
    aviso.textContent = 'Tu cuenta y tus datos se han borrado.';
  } catch (error) {
    aviso.style.color = '#c62828';
    aviso.textContent = error.message === 'Failed to fetch' ? 'No hay conexión con el servidor' : error.message;
    boton.disabled = false;
  }
});
</script>
</body>
</html>`;
}
