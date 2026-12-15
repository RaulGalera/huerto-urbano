import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { AuthRequest, exchangeCodeAsync, makeRedirectUri, ResponseType } from 'expo-auth-session';
import { hayNube, NUBE } from './nube';

WebBrowser.maybeCompleteAuthSession();

function enEscritorio() {
  return Platform.OS === 'web' && typeof window !== 'undefined' && window.location.protocol === 'app:';
}

export function hayGoogle(config = NUBE) {
  return hayNube(config) && Boolean(config.dominio) && !enEscritorio();
}

export function rutasGoogle(dominio) {
  const base = 'https://' + dominio;
  return {
    authorizationEndpoint: base + '/oauth2/authorize',
    tokenEndpoint: base + '/oauth2/token',
    revocationEndpoint: base + '/oauth2/revoke',
  };
}

export async function pedirTokensGoogle(config = NUBE, auth = { AuthRequest, exchangeCodeAsync, makeRedirectUri }) {
  const rutas = rutasGoogle(config.dominio);
  const redirectUri = auth.makeRedirectUri({ scheme: 'huertourbano', path: 'auth' });
  const peticion = new auth.AuthRequest({
    clientId: config.cliente,
    redirectUri,
    scopes: ['openid', 'email', 'profile'],
    responseType: ResponseType.Code,
    usePKCE: true,
    extraParams: { identity_provider: 'Google' },
  });
  const respuesta = await peticion.promptAsync(rutas);
  if (respuesta.type !== 'success') return null;
  const tokens = await auth.exchangeCodeAsync(
    {
      clientId: config.cliente,
      code: respuesta.params.code,
      redirectUri,
      extraParams: { code_verifier: peticion.codeVerifier },
    },
    rutas,
  );
  return {
    IdToken: tokens.idToken,
    AccessToken: tokens.accessToken,
    RefreshToken: tokens.refreshToken,
    ExpiresIn: tokens.expiresIn || 3600,
  };
}
