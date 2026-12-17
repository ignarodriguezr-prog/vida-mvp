# V.I.D.A. · MVP del Sprint 1

**Vigilancia Inteligente y Detección Automática**: aplicación de alerta temprana y evacuación ante incendios forestales en zonas urbano-forestales de Chile.

**Repositorio:** https://github.com/ignarodriguezr-prog/vida-mvp

Proyecto semestral de **Ingeniería de Requisitos (RQY1101)** · DuocUC, Escuela de Informática y Telecomunicaciones · Sede Antonio Varas · Sección 001V · Docente: Felipe Zambrano.

| Integrante | Rol en el equipo |
| --- | --- |
| Ignacio Rodríguez | Product Owner · Developer |
| Benjamín Delgado | Scrum Master · Developer (QA) |

---

## ¿Qué hace la app?

Cuando hay un incendio grave (nivel 3), la app muestra una **pantalla roja con sirena**, guía a la persona **paso a paso hasta una zona segura** con un mapa que funciona sin internet, y le permite **llamar a emergencias**. Además enseña qué hacer antes, durante y después de un incendio.

> Los datos de incendios, mapas, GPS y sensores son **simulados**. La lógica y la interfaz son reales.

| Visitante | Alerta nivel 3 | A salvo: aviso a la familia |
| --- | --- | --- |
| ![Visitante](docs/capturas/visitante.png) | ![Alerta](docs/capturas/alerta-nivel-3.png) | ![Aviso a la familia](docs/capturas/aviso-familia.png) |

## Los dos perfiles del MVP

| Acción | Residente | Visitante | HU |
| --- | :---: | :---: | :---: |
| Ingresar con su rol y comuna | ✅ con RUT (ClaveÚnica) | ✅ con correo | HU-01 |
| Registrar condiciones del hogar (adultos mayores, movilidad reducida, mascotas) | ✅ | — | HU-01 |
| Ver "Mi estadía" (fecha, mapa offline descargado, zona segura) | — | ✅ | HU-01 |
| Recibir alerta crítica con sirena y vibración | ✅ | ✅ | HU-02 |
| Seguir la ruta de escape hasta "Estoy a salvo" | ✅ | ✅ | HU-03 |
| Avisar a su familia por WhatsApp o SMS que está a salvo | ✅ | ✅ | HU-03 |
| Enviar reporte de humo con dirección (azimut) y foto | ✅ verificado | ✅ llega como **no verificado** | HU-04 |
| Guía en 4 fases y llamadas a 130, 131, 132 y 133 | ✅ | ✅ | HU-05 |
| Cambiar idioma, tema y comuna | ✅ | ✅ | HU-06 |

**¿Por qué el reporte del visitante llega "no verificado"?** El residente entra con su RUT y ClaveÚnica, así que sabemos quién es. El visitante entra solo con un correo. Por eso su reporte llega marcado **NO VERIFICADO (cuenta visitante)** y con menor prioridad, y el operador lo revisa antes de alertar. Así nadie se queda sin poder avisar y se reducen las falsas alarmas.

La matriz de permisos está en [`src/domain/roles.ts`](src/domain/roles.ts) y la interfaz la consulta para mostrar u ocultar cada acción.

## Cómo probarla

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
git clone https://github.com/ignarodriguezr-prog/vida-mvp.git
cd vida-mvp
npm install
npm run dev        # abre http://localhost:3000
npm test           # ejecuta las 60 pruebas automáticas
npm run build      # genera la versión de producción en dist/
```

En la pantalla de ingreso usa **Demo Residente** o **Demo Visitante**. A la derecha del teléfono, el panel **Criterios de aceptación · Sprint 1** se marca solo a medida que usas la app con cada perfil (R = residente, V = visitante).

Guion paso a paso para la demostración: [`docs/GUION_DEMO.md`](docs/GUION_DEMO.md).

## Pruebas

**60 pruebas, 60 aprobadas** (Vitest + Testing Library). GitHub Actions las vuelve a ejecutar en cada `push` (`.github/workflows/pruebas.yml`). Detalle por historia en [`docs/PRUEBAS.md`](docs/PRUEBAS.md).

| Historia | Pruebas |
| --- | :---: |
| HU-01 Registro, comuna y rol | 14 |
| HU-02 Alerta crítica | 5 |
| HU-02 + HU-03 flujo alerta → ruta → "Estoy a salvo" | 1 |
| HU-03 Mapa, ruta de escape y aviso a la familia | 8 |
| HU-04 Reporte ciudadano (verificado y no verificado) | 7 |
| HU-05 Guía y números de emergencia | 3 |
| HU-06 Idioma, tema y zona | 3 |
| Perfiles residente / visitante (incluye HU-07 fuera del MVP) | 12 |
| Panel de criterios de aceptación + guion completo de la demo | 7 |

## Alcance del Sprint 1

- **Incluido (MVP):** HU-01 a HU-06, para residentes y visitantes.
- **Fuera del Sprint 1:**
  - HU-07 (red vecinal Bluetooth): **se retiró de la app** porque una app web no puede enviar mensajes Bluetooth entre teléfonos; necesita una app Android nativa. En la pestaña *Reportar* del residente se explica por qué.
  - HU-08 (panel del operador): aparece solo como **vista previa** marcada "Sprint 2" en la Vista Computador.
  - El detalle está en [`docs/PLANIFICACION_SPRINT1.md`](docs/PLANIFICACION_SPRINT1.md).

## Estructura

```
src/
├── domain/        Reglas del negocio sin interfaz (se prueban solas)
│   ├── registration.ts   HU-01 validación de RUT, correo, contraseña y comuna
│   ├── roles.ts          Qué puede hacer cada perfil
│   ├── emergency.ts      HU-02 a HU-05 alerta, ruta, reporte y números
│   └── acceptance.ts     Criterios de aceptación del Sprint 1
├── components/    Pantallas (PhoneView = app móvil, ComputerView = vista previa Sprint 2)
├── data/          Comunas, mapas simulados y textos en español e inglés
└── utils/audio.ts Sirena con Web Audio API
docs/              Planificación, Definition of Done, pruebas y guion de demo
```

## Historial y trazabilidad

Cada commit indica la historia de usuario que trabaja, por ejemplo `feat(HU-01, HU-04): …`. Para verlo:

```bash
git log --oneline
```

## Documentación

- [Planificación del Sprint 1 (MoSCoW, 5 etapas)](docs/PLANIFICACION_SPRINT1.md)
- [Definition of Done](docs/DEFINITION_OF_DONE.md)
- [Resultados de pruebas](docs/PRUEBAS.md)
- [Guion de demostración](docs/GUION_DEMO.md)

Prototipo original generado con Google AI Studio y luego refactorizado y probado por el equipo.
