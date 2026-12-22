import { useEffect, useEffectEvent, useState } from 'react';
import { Image, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores } from '../estilos';
import { useDatos } from '../datos';
import { fotoEnMemoria } from '../fotos';

export default function Foto({ id, datos, etiqueta, style, icono = 'image-outline', ajuste = 'cover' }) {
  const { leerFoto } = useDatos();
  const [uri, setUri] = useState(() => datos || fotoEnMemoria(id));

  const cargar = useEffectEvent(async (vivo) => {
    const d = await leerFoto(id);
    if (vivo.ok) setUri(d);
  });

  useEffect(() => {
    if (datos) {
      setUri(datos);
      return undefined;
    }
    const vivo = { ok: true };
    cargar(vivo);
    return () => {
      vivo.ok = false;
    };
  }, [id, datos]);

  if (!uri) {
    return (
      <View
        style={[style, { backgroundColor: colores.verdeClaro, alignItems: 'center', justifyContent: 'center' }]}
        accessible={Boolean(etiqueta)}
        accessibilityLabel={etiqueta}
        aria-hidden={!etiqueta}
      >
        <Ionicons name={icono} size={24} color={colores.verde} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      resizeMode={ajuste}
      style={style}
      accessible={Boolean(etiqueta)}
      accessibilityLabel={etiqueta}
      aria-hidden={!etiqueta}
      accessibilityIgnoresInvertColors
    />
  );
}
