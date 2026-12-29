import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Pagina from './Pagina';
import { colores, estilos } from '../estilos';
import { t } from '../idioma';

function Espera({ fallo, onReintentar, onCerrar }) {
  const dentro = fallo ? (
    <View role="alert">
      <Text style={[estilos.tarjetaTexto, { marginBottom: 14 }]}>
        {t('Esta parte no se ha podido descargar. Revisa la conexión y prueba otra vez.')}
      </Text>
      <Pressable accessibilityRole="button" onPress={onReintentar} style={estilos.botonSecundario}>
        <Text style={estilos.botonSecundarioTexto}>{t('Reintentar')}</Text>
      </Pressable>
    </View>
  ) : (
    <ActivityIndicator color={colores.verde} size="large" />
  );
  if (!onCerrar) return dentro;
  return (
    <Pagina titulo={t(fallo ? 'No se ha podido abrir' : 'Abriendo')} onCerrar={onCerrar}>
      {dentro}
    </Pagina>
  );
}

export function cargarAparte(importar) {
  let Lista = null;
  let enMarcha = null;

  function cargar() {
    if (!enMarcha) {
      enMarcha = importar().then(
        (modulo) => {
          Lista = modulo.default;
        },
        (error) => {
          enMarcha = null;
          throw error;
        },
      );
    }
    return enMarcha;
  }

  function Aparte(props) {
    const [estado, setEstado] = useState(Lista ? 'lista' : 'cargando');
    useEffect(() => {
      if (estado !== 'cargando') return undefined;
      let vivo = true;
      cargar().then(
        () => vivo && setEstado('lista'),
        () => vivo && setEstado('fallo'),
      );
      return () => {
        vivo = false;
      };
    }, [estado]);
    if (estado === 'lista') return <Lista {...props} />;
    const onCerrar = props.incrustado ? undefined : props.onCerrar;
    return <Espera fallo={estado === 'fallo'} onReintentar={() => setEstado('cargando')} onCerrar={onCerrar} />;
  }

  Aparte.cargar = cargar;
  return Aparte;
}

export async function cargarEnRatosLibres(pantallas, alQuedarLibre) {
  for (const pantalla of pantallas) {
    await new Promise((seguir) => alQuedarLibre(seguir));
    await pantalla.cargar().catch(() => {});
  }
}
