import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const nav = () => screen.getByRole('navigation', { name: 'Navegación móvil' });

describe('Flujos del Sprint 1 en la interfaz', () => {
  it('HU-01: un residente nuevo se registra y debe completar el tutorial', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Ingresar con ClaveÚnica' }));
    expect(screen.getByText(/Paso 1 \/ 3/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Completar preparación' }));
    expect(nav()).toBeInTheDocument();
  });

  it('HU-01: muestra el error si el RUT no es válido', async () => {
    const user = userEvent.setup();
    render(<App />);
    const rut = screen.getByLabelText('RUT (ClaveÚnica)');
    await user.clear(rut);
    await user.type(rut, '12.345.678-0');
    await user.click(screen.getByRole('button', { name: 'Ingresar con ClaveÚnica' }));
    expect(screen.getByText(/Ingresa un RUT chileno válido/)).toBeInTheDocument();
  });

  it('HU-02 y HU-03: alerta nivel 3 → silenciar → ruta → "Estoy a salvo"', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));
    await user.click(screen.getAllByRole('button', { name: 'Simular Alerta Nivel 3' })[0]);

    expect(screen.getByText('EVACÚA AHORA')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Silenciar sirena/ }));
    expect(screen.getByRole('button', { name: /Activar sirena/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver ruta de escape/ }));
    expect(screen.getByText(/Paso 1 de/)).toBeInTheDocument();
    while (screen.queryByRole('button', { name: 'Siguiente tramo' })) {
      await user.click(screen.getByRole('button', { name: 'Siguiente tramo' }));
    }
    await user.click(screen.getByRole('button', { name: /Estoy a salvo/ }));
    expect(screen.getByText(/Estás a salvo/)).toBeInTheDocument();
  });

  it('HU-04: el residente envía un reporte y recibe confirmación', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Residente' }));
    await user.click(within(nav()).getByRole('button', { name: /Reportar/ }));
    await user.click(screen.getByRole('button', { name: /Enviar reporte/ }));
    expect(screen.getByText(/Reporte registrado en Valparaíso/)).toBeInTheDocument();
  });

  it('HU-06: cambia todo a inglés desde Ajustes', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Demo Residente' }));
    await user.click(within(nav()).getByRole('button', { name: /Ajustes/ }));
    await user.click(screen.getByRole('button', { name: 'English' }));
    expect(within(nav()).getByRole('button', { name: /Settings/ })).toBeInTheDocument();
    expect(screen.getByTestId('role-badge')).toHaveTextContent('Resident');
  });
});

describe('Panel de verificación durante la demo', () => {
  it('se marca solo al usar la app con el perfil visitante', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByTestId('acceptance-score')).toHaveTextContent('0/26');

    await user.click(screen.getByRole('button', { name: 'Demo Visitante' }));
    await user.click(screen.getByRole('button', { name: /Avisa al 130 CONAF/ }));

    const panel = screen.getByTestId('acceptance-checklist');
    // registro + llamada de emergencia + aviso por teléfono
    expect(screen.getByTestId('acceptance-score')).toHaveTextContent('3/26');
    expect(within(panel).getAllByLabelText('visitor ok')).toHaveLength(3);
    expect(within(panel).queryAllByLabelText('resident ok')).toHaveLength(0);
  });
});

describe('Guion de demostración completo (docs/GUION_DEMO.md)', () => {
  async function demoProfile(user: ReturnType<typeof userEvent.setup>, role: 'Residente' | 'Visitante') {
    await user.click(screen.getByRole('button', { name: `Demo ${role}` }));
    // HU-01: tutorial obligatorio desde Ajustes
    await user.click(within(nav()).getByRole('button', { name: /Ajustes/ }));
    await user.click(screen.getByRole('button', { name: /Ver tutorial/ }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Completar preparación' }));
    // HU-04
    if (role === 'Residente') {
      await user.click(within(nav()).getByRole('button', { name: /Reportar/ }));
      await user.click(screen.getByRole('button', { name: /Enviar reporte/ }));
    } else {
      await user.click(within(nav()).getByRole('button', { name: /Inicio/ }));
      await user.click(screen.getByRole('button', { name: /Avisa al 130 CONAF/ }));
      await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    }
    // HU-02 y HU-03
    await user.click(screen.getAllByRole('button', { name: 'Simular Alerta Nivel 3' })[0]);
    await user.click(screen.getByRole('button', { name: /Silenciar sirena/ }));
    await user.click(screen.getByRole('button', { name: /Ver ruta de escape/ }));
    while (screen.queryByRole('button', { name: 'Siguiente tramo' })) {
      await user.click(screen.getByRole('button', { name: 'Siguiente tramo' }));
    }
    await user.click(screen.getByRole('button', { name: /Estoy a salvo/ }));
    await user.click(screen.getByRole('link', { name: 'Avisar por WhatsApp' }));
    await user.click(screen.getAllByRole('button', { name: 'Desactivar Alerta' })[0]);
    // HU-05
    await user.click(within(nav()).getByRole('button', { name: /Guía/ }));
    await user.click(screen.getByRole('button', { name: /132/ }));
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    // HU-06
    await user.click(within(nav()).getByRole('button', { name: /Ajustes/ }));
    await user.selectOptions(screen.getByRole('combobox'), 'quilpue');
    await user.click(screen.getByRole('button', { name: 'Oscuro' }));
    await user.click(screen.getByRole('button', { name: 'English' }));
    await user.click(screen.getByRole('button', { name: 'Español' }));
    await user.click(screen.getAllByRole('button', { name: 'Cerrar sesión' })[0]);
  }

  it('demuestra los 26 criterios con ambos perfiles', async () => {
    const user = userEvent.setup();
    render(<App />);
    await demoProfile(user, 'Visitante');
    await demoProfile(user, 'Residente');
    expect(screen.getByTestId('acceptance-score')).toHaveTextContent('26/26');
  });
});
