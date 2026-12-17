import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const mobileNav = () => screen.getByRole('navigation', { name: 'Navegación móvil' });

describe('Perfiles en la app: residente y visitante', () => {
  it('el residente ve la pestaña Reportar y el resumen de su hogar', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Residente' }));

    expect(screen.getByTestId('role-badge')).toHaveTextContent('Residente');
    expect(within(mobileNav()).getByRole('button', { name: /Reportar/ })).toBeInTheDocument();
    expect(screen.getByTestId('household-summary')).toHaveTextContent('Adultos mayores');
    expect(screen.queryByTestId('visitor-stay')).not.toBeInTheDocument();
  });

  it('el visitante ve su estadía y puede reportar, con aviso de "no verificado"', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));

    expect(screen.getByTestId('role-badge')).toHaveTextContent('Visitante');
    expect(screen.getByTestId('visitor-stay')).toHaveTextContent('Pucón');
    expect(screen.queryByTestId('household-summary')).not.toBeInTheDocument();

    await user.click(within(mobileNav()).getByRole('button', { name: /Reportar/ }));
    expect(screen.getByTestId('unverified-notice')).toHaveTextContent('NO VERIFICADO');
    await user.click(screen.getByRole('button', { name: /Enviar reporte/ }));
    expect(screen.getByText(/como NO VERIFICADO \(cuenta visitante\)/)).toBeInTheDocument();
  });

  it('el residente no ve el aviso de "no verificado"', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Residente' }));
    await user.click(within(mobileNav()).getByRole('button', { name: /Reportar/ }));
    expect(screen.queryByTestId('unverified-notice')).not.toBeInTheDocument();
  });

  it('cada perfil muestra sus acciones y las que no tiene, con motivo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));
    const card = screen.getByTestId('role-actions');
    expect(card).toHaveTextContent('Qué puedo hacer como Visitante');
    expect(card).toHaveTextContent('Solo residentes: el visitante no tiene un hogar');
  });

  it('el formulario del visitante pide correo y estadía, sin condiciones del hogar', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByTestId('household-conditions')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Visitante / Turista' }));
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Mi estadía termina el')).toBeInTheDocument();
    expect(screen.queryByLabelText('RUT (ClaveÚnica)')).not.toBeInTheDocument();
    expect(screen.queryByTestId('household-conditions')).not.toBeInTheDocument();
  });

  it('HU-07 no está en el MVP: se explica por qué no es viable y no hay botones Bluetooth', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Residente' }));
    await user.click(within(mobileNav()).getByRole('button', { name: /Reportar/ }));
    expect(screen.getByTestId('hu07-not-viable')).toHaveTextContent('Aún no es viable');
    expect(screen.queryByRole('button', { name: /Necesito ayuda/ })).not.toBeInTheDocument();
  });
});
