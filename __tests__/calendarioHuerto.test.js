import { render, screen } from '@testing-library/react-native';
import CalendarioHuerto from '../src/componentes/CalendarioHuerto';
import { hoy } from '../src/datos';
import { diasHastaCosecha, sumarDias } from '../src/cultivos';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

function sembradaPara(faltan) {
  const fecha = sumarDias(hoy(), faltan - diasHastaCosecha({ cultivo: 'Rábano', fecha: hoy() }));
  return { id: 's1', cultivo: 'Rábano', parcelaId: 'p1', temporadaId: 't1', fecha };
}

function pintar(siembra) {
  const datos = { parcelas: [{ id: 'p1', nombre: 'Patio' }], siembras: [siembra], cosechas: [], ajustes: {} };
  return render(<CalendarioHuerto datos={datos} siembras={datos.siembras} />);
}

test('si falta poco para cosechar no dice que no hay nada pendiente', async () => {
  await pintar(sembradaPara(5));
  expect(screen.getByText('Hoy no hay nada listo para cosechar.')).toBeTruthy();
  expect(screen.getByText('Rábano en 5 días')).toBeTruthy();
});

test('lo que ya esta listo sale con su parcela', async () => {
  await pintar(sembradaPara(0));
  expect(screen.getByText('Rábano (Patio) lista para cosechar')).toBeTruthy();
  expect(screen.queryByText('Hoy no hay nada listo para cosechar.')).toBeNull();
});
