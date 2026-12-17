# Resultados de pruebas · Sprint 1

Herramientas: **Vitest 5** + **Testing Library** sobre **jsdom**. Comando: `npm test` (o `npm run test:report` para ver el detalle).

## Resumen

| Fecha | Archivos | Pruebas | Aprobadas | Fallidas |
| --- | :---: | :---: | :---: | :---: |
| 17/12/2026 | 7 | 60 | 60 | 0 |

Tipos de prueba:

- **Unitarias** (`src/domain/*.test.ts`): reglas del negocio por criterio de aceptación.
- **De contenido** (`src/data/content.test.ts`): guía en 4 fases y textos completos ES/EN.
- **De interfaz** (`src/components/*.test.tsx`): se usa la app como lo haría una persona (clics y formularios) con cada perfil.

## Detalle

### Flujos del Sprint 1 en la interfaz
`src/components/Flows.test.tsx`

| Resultado | Prueba |
| :---: | --- |
| ✅ | HU-01: un residente nuevo se registra y debe completar el tutorial |
| ✅ | HU-01: muestra el error si el RUT no es válido |
| ✅ | HU-02 y HU-03: alerta nivel 3 → silenciar → ruta → "Estoy a salvo" |
| ✅ | HU-04: el residente envía un reporte y recibe confirmación |
| ✅ | HU-06: cambia todo a inglés desde Ajustes |

### Panel de verificación durante la demo
`src/components/Flows.test.tsx`

| Resultado | Prueba |
| :---: | --- |
| ✅ | se marca solo al usar la app con el perfil visitante |

### Guion de demostración completo (docs/GUION_DEMO.md)
`src/components/Flows.test.tsx`

| Resultado | Prueba |
| :---: | --- |
| ✅ | demuestra los 27 criterios con ambos perfiles |

### Perfiles en la app: residente y visitante
`src/components/Roles.test.tsx`

| Resultado | Prueba |
| :---: | --- |
| ✅ | el residente ve la pestaña Reportar y el resumen de su hogar |
| ✅ | el visitante ve su estadía y puede reportar, con aviso de "no verificado" |
| ✅ | el residente no ve el aviso de "no verificado" |
| ✅ | cada perfil muestra sus acciones y las que no tiene, con motivo |
| ✅ | el formulario del visitante pide correo y estadía, sin condiciones del hogar |
| ✅ | HU-07 no está en el MVP: se explica por qué no es viable y no hay botones Bluetooth |

### HU-02 · Alerta crítica con sirena y vibración
`src/domain/emergency.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA1: muestra la pantalla roja solo ante un incendio de nivel 3 |
| ✅ | CA1: no interrumpe el tutorial obligatorio ni aparece sin sesión |
| ✅ | CA2: la sirena suena y se puede silenciar |
| ✅ | CA2: al cerrar la alerta ("Entendido") la sirena se detiene |
| ✅ | la regla 30-30-30 detecta condiciones críticas de propagación |

### HU-03 · Mapa y ruta de escape offline
`src/domain/emergency.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA3: calcula la distancia restante según el paso actual |
| ✅ | CA3: estima el tiempo en vehículo (mínimo 2 minutos) |
| ✅ | CA3: habilita "Estoy a salvo" solo en el último paso |
| ✅ | CA1: las 6 comunas tienen ruta con pasos, distancias y zona segura |

### HU-03 · CA4: avisar a la familia que estoy a salvo
`src/domain/emergency.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | usa la zona segura donde termina la ruta |
| ✅ | arma un mensaje con nombre, zona segura, comuna y hora |
| ✅ | tiene versión en inglés para el visitante extranjero |
| ✅ | genera enlaces de WhatsApp y SMS con el mensaje ya escrito |

### HU-04 · Reporte ciudadano
`src/domain/emergency.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA2: registra comuna, coordenadas, hora y azimut |
| ✅ | el reporte de un residente llega verificado |
| ✅ | el reporte de un visitante llega marcado NO VERIFICADO y con menor prioridad |
| ✅ | queda pendiente de validación por el operador (no alerta sola) |
| ✅ | sin descripción, genera un texto automático con el azimut |
| ✅ | normaliza el azimut entre 0 y 359 grados |

### HU-05 · Números de emergencia
`src/domain/emergency.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA2: incluye 130, 131, 132 y 133 |

### Perfiles residente y visitante (matriz de permisos)
`src/domain/roles.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | ambos perfiles reciben la alerta, siguen la ruta y usan la guía |
| ✅ | ambos reportan humo (HU-04), pero solo el residente registra su hogar (HU-01) |
| ✅ | solo el visitante ve la información de su estadía |
| ✅ | cada acción restringida explica el motivo al otro perfil |
| ✅ | cada acción está trazada a una historia de usuario |
| ✅ | las acciones del Sprint 1 solo usan HU-01 a HU-06 |
| ✅ | los perfiles no tienen exactamente las mismas acciones |

### HU-01 · Registro, comuna y rol
`src/domain/registration.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA1: valida los datos de ingreso › acepta un RUT con dígito verificador correcto |
| ✅ | CA1: valida los datos de ingreso › rechaza un RUT con dígito verificador incorrecto o mal formado |
| ✅ | CA1: valida los datos de ingreso › valida el formato del correo del visitante |
| ✅ | CA1: valida los datos de ingreso › exige nombre, contraseña de 8+ caracteres y comuna |
| ✅ | CA1: valida los datos de ingreso › acepta un formulario completo de residente y de visitante |
| ✅ | CA2: el rol define cómo se identifica la persona › el residente se identifica con RUT (ClaveÚnica), no con correo |
| ✅ | CA2: el rol define cómo se identifica la persona › el visitante se identifica con correo, no con RUT |
| ✅ | CA3: guarda la comuna y las condiciones del hogar › guarda la comuna elegida para cargar su mapa |
| ✅ | CA3: guarda la comuna y las condiciones del hogar › solo el residente registra condiciones críticas del hogar |
| ✅ | CA3: guarda la comuna y las condiciones del hogar › el visitante guarda la fecha de término de su estadía |
| ✅ | CA3: guarda la comuna y las condiciones del hogar › todo perfil nuevo debe hacer el tutorial obligatorio |

### HU-05 · Guía y preparación
`src/data/content.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA1: la guía tiene 4 fases (antes, durante, si el fuego te alcanza, después) |
| ✅ | CA1: cada fase tiene pictogramas y texto en español e inglés |

### HU-06 · Idioma, tema y zona
`src/data/content.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | CA1: todos los textos existen en español y en inglés |
| ✅ | CA3: el selector de zona ofrece las 6 comunas con identificador único |

### Panel de criterios de aceptación del Sprint 1
`src/domain/acceptance.test.ts`

| Resultado | Prueba |
| :---: | --- |
| ✅ | cubre exactamente las historias HU-01 a HU-06 |
| ✅ | parte en cero y cuenta pares (criterio, perfil) |
| ✅ | un evento marca el criterio solo para el perfil que lo hizo |
| ✅ | no duplica eventos repetidos |
| ✅ | el criterio "no verificado" de HU-04 aplica solo al visitante |

## Prueba manual

Se ejecutó el guion de `docs/GUION_DEMO.md` en Chromium de escritorio (1280 px) sobre la versión compilada (`npm run build`). El panel de criterios de aceptación terminó en **27/27** con ambos perfiles.
