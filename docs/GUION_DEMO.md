# Guion de demostración (≈ 4 minutos)

Abrir la app. A la derecha del teléfono está el panel **Criterios de aceptación · Sprint 1**: debe partir en **0/27** (botón *Reiniciar*).

## 1. Visitante (≈ 2 min)
1. **Demo Visitante** → entra John Smith en Pucón. *(HU-01)*
   - Mostrar la etiqueta morada **VISITANTE**, la tarjeta **Mi estadía** y la lista **Qué puedo hacer como Visitante**.
   - Mostrar que **no** puede registrar su hogar: el motivo aparece en la lista.
   - **Ajustes → Ver tutorial y micro-curso nuevamente** → completar los 3 pasos (tutorial obligatorio). *(HU-01)*
2. **Reportar** → leer el aviso amarillo → **Enviar reporte** → la confirmación dice **NO VERIFICADO (cuenta visitante)**. *(HU-04)*
3. **Simular Alerta Nivel 3** → pantalla roja y sirena → **Silenciar sirena**. *(HU-02)*
4. **Ver ruta de escape** → *Siguiente tramo* hasta **Confirmar: Estoy a salvo** → **Avisar por WhatsApp** a la familia. *(HU-03)*
5. **Desactivar Alerta**. Pestaña **Guía** → abrir una fase y tocar **132**. *(HU-05)*
6. **Ajustes** → otra comuna, tema Oscuro, English y volver a Español. *(HU-06)*

## 2. Residente (≈ 2 min)
1. **Cerrar sesión** → **Demo Residente** → Camila Rojas en Valparaíso. *(HU-01)*
   - Mostrar la etiqueta azul **RESIDENTE** y **Mi hogar** (adultos mayores, mascotas).
   - Ajustes → ver el tutorial. *(HU-01)*
2. **Reportar** → mover el azimut → **Enviar reporte** → aparece la confirmación, sin la marca de no verificado. *(HU-04)*
3. Repetir alerta → silenciar → ruta → "Estoy a salvo" → avisar a la familia. *(HU-02, HU-03)*
4. Guía, número de emergencia, idioma, tema y comuna. *(HU-05, HU-06)*

**Final:** el panel muestra **27/27**. Todos los criterios se demostraron con los dos perfiles.

> Este mismo recorrido está automatizado en la prueba *"demuestra los 27 criterios con ambos perfiles"* (`src/components/Flows.test.tsx`).
> Un usuario que se registra con el formulario (en vez del botón Demo) ve el tutorial de inmediato y no puede saltarlo.
