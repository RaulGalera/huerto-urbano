import { fireEvent, render, screen } from '@testing-library/react-native';
import SelectorFecha from '../src/componentes/SelectorFecha';
import Legal from '../src/pantallas/Legal';
import { fechaLocal, verFecha } from '../src/util';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

describe('SelectorFecha', () => {
  test('abre el mes de la fecha y devuelve el dia elegido en DD/MM/AAAA', async () => {
    const onCambio = jest.fn();
    await render(<SelectorFecha valor="10/03/2026" onCambio={onCambio} />);
    await fireEvent.press(screen.getByText('10/03/2026'));
    expect(screen.getByText('Marzo 2026')).toBeTruthy();
    expect(screen.getByRole('button', { name: '10/03/2026', selected: true })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '11/03/2026', selected: true })).toBeNull();
    await fireEvent.press(screen.getByLabelText('21/03/2026'));
    expect(onCambio).toHaveBeenCalledWith('21/03/2026');
    expect(screen.queryByText('Marzo 2026')).toBeNull();
  });

  test('cambia de mes y de ano con las flechas', async () => {
    await render(<SelectorFecha valor="15/12/2026" onCambio={() => {}} />);
    await fireEvent.press(screen.getByText('15/12/2026'));
    await fireEvent.press(screen.getByLabelText('Mes siguiente'));
    expect(screen.getByText('Enero 2027')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Mes anterior'));
    await fireEvent.press(screen.getByLabelText('Mes anterior'));
    expect(screen.getByText('Noviembre 2026')).toBeTruthy();
  });

  test('sin fecha abre en el mes de desde o en hoy', async () => {
    await render(<SelectorFecha valor="" desde="05/02/2027" onCambio={() => {}} />);
    await fireEvent.press(screen.getByText('Elegir fecha'));
    expect(screen.getByText('Febrero 2027')).toBeTruthy();
  });

  test('el boton Hoy pone la fecha de hoy y Cerrar no cambia nada', async () => {
    const onCambio = jest.fn();
    await render(<SelectorFecha valor="" onCambio={onCambio} />);
    await fireEvent.press(screen.getByText('Elegir fecha'));
    await fireEvent.press(screen.getAllByText('Cerrar')[0]);
    expect(onCambio).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Elegir fecha'));
    await fireEvent.press(screen.getByText('Hoy'));
    expect(onCambio).toHaveBeenCalledWith(verFecha(fechaLocal()));
  });

  test('febrero de un ano bisiesto tiene 29 dias', async () => {
    await render(<SelectorFecha valor="01/02/2028" onCambio={() => {}} />);
    await fireEvent.press(screen.getByText('01/02/2028'));
    expect(screen.getByLabelText('29/02/2028')).toBeTruthy();
    expect(screen.queryByLabelText('30/02/2028')).toBeNull();
  });
});

describe('Legal', () => {
  test('muestra los textos legales y se puede volver', async () => {
    const onCerrar = jest.fn();
    await render(<Legal onCerrar={onCerrar} />);
    expect(screen.getByText('Privacidad y aviso legal')).toBeTruthy();
    expect(screen.getAllByRole('header').length).toBeGreaterThan(2);
    await fireEvent.press(screen.getByLabelText('Volver'));
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });
});
