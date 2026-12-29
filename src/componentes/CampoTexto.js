import { useId, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from './Icono';
import { colores, estilos, tam, porTema } from '../estilos';
import { t } from '../idioma';

export default function CampoTexto({
  etiqueta,
  valor,
  onCambio,
  icono,
  ejemplo,
  pista,
  bien,
  error,
  secreto,
  visible,
  onVer,
  onEnviar,
  onSalir,
  refCampo,
  ...resto
}) {
  const id = useId();
  const [foco, setFoco] = useState(false);
  const [mayusculas, setMayusculas] = useState(false);
  const est = crearEstilos();
  const nota = error || (secreto && foco && mayusculas ? t('Tienes las mayúsculas activadas') : pista);
  const color = error ? colores.rojo : bien ? colores.verde : colores.gris;

  function mirarMayusculas(e) {
    const origen = e.getModifierState ? e : e.nativeEvent;
    if (origen && origen.getModifierState) setMayusculas(origen.getModifierState('CapsLock'));
  }

  return (
    <View>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <View dataSet={{ caja: '' }} style={[est.caja, foco && est.cajaFoco, error && est.cajaError]}>
        {icono ? <Ionicons name={icono} size={20} color={foco ? colores.verde : colores.gris} /> : null}
        <TextInput
          ref={refCampo}
          style={est.campo}
          accessibilityLabel={etiqueta}
          accessibilityHint={nota || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={nota ? id : undefined}
          value={valor}
          onChangeText={onCambio}
          secureTextEntry={Boolean(secreto) && !visible}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={ejemplo}
          placeholderTextColor={colores.gris}
          onFocus={() => setFoco(true)}
          onBlur={() => {
            setFoco(false);
            if (onSalir) onSalir();
          }}
          onKeyPress={secreto ? mirarMayusculas : undefined}
          onSubmitEditing={onEnviar}
          submitBehavior={onEnviar ? 'submit' : undefined}
          returnKeyType="next"
          {...resto}
        />
        {onVer ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(visible ? 'Ocultar contraseña' : 'Mostrar contraseña')}
            onPress={() => onVer(!visible)}
            style={est.ojo}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={colores.gris} />
          </Pressable>
        ) : null}
      </View>
      {nota ? (
        <View style={est.nota}>
          {error || bien ? (
            <Ionicons
              name={error ? 'alert-circle' : 'checkmark-circle'}
              size={15}
              color={color}
              style={est.notaIcono}
            />
          ) : null}
          <Text nativeID={id} style={[est.notaTexto, { color }]}>
            {nota}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const crearEstilos = porTema(() =>
  StyleSheet.create({
    caja: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 52,
      paddingLeft: 14,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colores.bordeCampo,
      backgroundColor: colores.superficieAlta,
    },
    cajaFoco: { borderColor: colores.verde },
    cajaError: { borderColor: colores.rojo },
    campo: {
      flex: 1,
      minWidth: 0,
      minHeight: 48,
      marginVertical: 1,
      paddingRight: 12,
      paddingLeft: 2,
      borderRadius: 12,
      fontSize: tam(16),
      color: colores.texto,
    },
    ojo: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
    nota: { flexDirection: 'row', gap: 5, marginTop: 5 },
    notaIcono: { marginTop: 2 },
    notaTexto: { flex: 1, fontSize: tam(13), lineHeight: tam(18) },
  }),
);
