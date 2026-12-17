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

  it('el visitante no ve Reportar: avisa por teléfono y ve su estadía', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));

    expect(screen.getByTestId('role-badge')).toHaveTextContent('Visitante');
    expect(within(mobileNav()).queryByRole('button', { name: /Reportar/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Avisa al 130 CONAF/ })).toBeInTheDocument();
    expect(screen.getByTestId('visitor-stay')).toHaveTextContent('Pucón');
    expect(screen.queryByTestId('household-summary')).not.toBeInTheDocument();
  });

  it('cada perfil muestra sus acciones y las que no tiene, con motivo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));
    const card = screen.getByTestId('role-actions');
    expect(card).toHaveTextContent('Qué puedo hacer como Visitante');
    expect(card).toHaveTextContent('Solo residentes verificados con ClaveÚnica');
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
