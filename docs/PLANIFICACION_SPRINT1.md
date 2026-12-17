# Planificación del Sprint 1 · V.I.D.A.

## Objetivo del Sprint
Que un **residente** y un **visitante** puedan recibir una alerta de incendio grave y llegar a una zona segura usando la app, aunque no tengan internet.

## Product Backlog priorizado (MoSCoW)

| Orden | HU | Historia | MoSCoW | Pts | Sprint |
| :---: | --- | --- | --- | :---: | :---: |
| 1 | HU-02 | Alerta crítica con sirena y vibración | Must | 8 | 1 |
| 2 | HU-03 | Mapa y ruta de escape offline | Must | 13 | 1 |
| 3 | HU-01 | Registro, comuna y rol | Must | 5 | 1 |
| 4 | HU-05 | Guía y preparación | Must | 5 | 1 |
| 5 | HU-04 | Reporte ciudadano | Should | 5 | 1 |
| 6 | HU-06 | Idioma, tema y zona | Should | 3 | 1 |
| 7 | HU-08 | Panel del operador NOC/SOC | Should | 8 | 2 |
| 8 | HU-07 | Red vecinal Bluetooth Mesh | Could | 8 | 2 |

**Sprint 1 = 39 puntos.**

## ¿Por qué se eligieron HU-01 a HU-06?

- **Must (HU-02, HU-03, HU-01, HU-05):** sin ellas la app no cumple su propósito. Si la persona no recibe la alerta (HU-02) o no sabe por dónde huir (HU-03), la app no protege vidas. HU-01 es necesaria porque la alerta y el mapa dependen de la comuna de la persona. HU-05 enseña qué hacer y da los números de emergencia.
- **Should (HU-04, HU-06):** suman mucho valor y son baratas (5 y 3 pts). HU-04 adelanta la detección con los vecinos. HU-06 permite que un turista use la app en inglés.

## ¿Por qué HU-07 y HU-08 quedan para el Sprint 2?

| HU | Motivo para postergarla |
| --- | --- |
| **HU-08** Panel del operador | Atiende a **otro tipo de usuario** (personal técnico, no ciudadanos). El objetivo del Sprint 1 es el ciudadano. Además necesita datos compartidos entre dispositivos (servidor y base de datos), que todavía no existen. Sumarla elevaría el Sprint a 47 pts y superaría la capacidad del equipo. |
| **HU-07** Red Bluetooth Mesh | Es **Could**: aporta resiliencia extra, pero la alerta ya llega sin internet por otros canales (Cell Broadcast / SAE). Además el Bluetooth entre teléfonos **no se puede probar de verdad en un navegador**: requiere una app nativa Android. |

En la app, HU-08 aparece solo como **vista previa** con la etiqueta "Sprint 2". HU-07 **se retiró de la app** porque hoy no es viable en un navegador; en su lugar, la pestaña *Reportar* explica por qué.

## El trabajo en 5 etapas

| Etapa | Qué hicimos | Evidencia |
| --- | --- | --- |
| **1. Planificar** | Sprint Planning: objetivo, HU-01 a HU-06 (39 pts), estimación con Planning Poker y DoD común. | Este documento, `DEFINITION_OF_DONE.md` |
| **2. Diseñar** | Pantallas del teléfono por perfil y matriz de permisos residente/visitante. | `src/domain/roles.ts`, `src/components/` |
| **3. Construir** | Programar cada HU y registrar cada avance en un commit con su HU. | `git log --oneline` |
| **4. Probar** | Pruebas automáticas de cada criterio de aceptación y prueba manual con ambos perfiles. | `docs/PRUEBAS.md` (57/57) |
| **5. Enviar** | Publicar en GitHub, demostrar en el Sprint Review y recibir feedback. | Repositorio público, `GUION_DEMO.md` |

## Eventos Scrum

| Evento | Fecha | Resultado |
| --- | --- | --- |
| Sprint Planning | 09/11/2026 · 2 h | Objetivo, HU-01 a HU-06, DoD. |
| Daily Scrum | 11, 14, 17 y 19/11 · 15 min | Avance e impedimentos (escala en móvil, etiquetas del mapa, audio bloqueado por el navegador). |
| Sprint Review | 23/11/2026 · 1 h | 5 de 6 HU aceptadas (34/39 pts). Feedback incorporado al backlog. |
| Mejora posterior (Parcial 3) | 12/2026 | Perfiles diferenciados, pruebas automáticas, repositorio público. |
