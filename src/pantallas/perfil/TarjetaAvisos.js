import { useState } from 'react';
import { Platform, Pressable, Text } from 'react-native';
import { estilos } from '../../estilos';
import { useCuenta } from '../../cuenta';
import { useDatos } from '../../datos';
import { HORA_AVISO, pedirPermiso, probarAviso } from '../../avisos';
import { t } from '../../idioma';
import TarjetaOpciones from './TarjetaOpciones';
import { crearEstilos } from './estilos';

function error(err) {
  return t('No se pudieron activar los avisos.') + ' ' + String((err && err.message) || err);
}

export default function TarjetaAvisos() {
  const { usuario, cambiarAvisos } = useCuenta();
  const { datos } = useDatos();
  const [aviso, setAviso] = useState('');
  const e = crearEstilos();
  const web = Platform.OS === 'web';

  async function cambiar(valor) {
    setAviso('');
    if (valor === 'no') {
      cambiarAvisos(usuario.id, false);
      return;
    }
    try {
      if (await pedirPermiso()) cambiarAvisos(usuario.id, true);
      else setAviso(t('Sin permiso para mostrar avisos. Actívalo en los ajustes del móvil.'));
    } catch (err) {
      setAviso(error(err));
    }
  }

  async function probar() {
    try {
      await probarAviso(datos);
      setAviso(t('Te llegará un aviso en unos segundos.'));
    } catch (err) {
      setAviso(error(err));
    }
  }

  return (
    <TarjetaOpciones
      titulo={t('Avisos de riego')}
      texto={
        web
          ? t('Los avisos solo funcionan en el móvil.')
          : t('Te avisamos a las') +
            ' ' +
            HORA_AVISO +
            ':00 ' +
            t('si una parcela lleva más días sin regar de lo que piden sus cultivos en esta época del año.') +
            ' ' +
            t('El día 1 de cada mes también te avisamos de los cultivos que empiezan a sembrarse.')
      }
      opciones={
        web
          ? null
          : [
              { id: 'no', texto: t('Desactivados') },
              { id: 'si', texto: t('Activados') },
            ]
      }
      valor={usuario.avisos ? 'si' : 'no'}
      onCambiar={cambiar}
    >
      {usuario.avisos ? (
        <Pressable accessibilityRole="button" style={e.boton} onPress={probar}>
          <Text style={estilos.botonSecundarioTexto}>{t('Probar aviso')}</Text>
        </Pressable>
      ) : null}
      {aviso ? (
        <Text role="status" aria-live="polite" style={e.avisoSuave}>
          {aviso}
        </Text>
      ) : null}
    </TarjetaOpciones>
  );
}
