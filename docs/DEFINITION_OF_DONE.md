# Definition of Done (DoD) · V.I.D.A.

Una historia de usuario está **Terminada** solo si cumple **todos** estos puntos. Aplica igual a todas las historias del Sprint.

## Funcionalidad
1. Cumple **todos** sus criterios de aceptación.
2. Se demostró con **cada perfil que la usa** (residente y/o visitante), y quedó marcada en el panel *Criterios de aceptación · Sprint 1*.
3. El Product Owner la revisó y la aceptó.

## Calidad del código
4. Tiene **pruebas automáticas** de sus criterios de aceptación y `npm test` pasa al 100 %.
5. `npm run lint` (TypeScript) y `npm run build` terminan sin errores.
6. Las reglas del negocio están en `src/domain/`, separadas de las pantallas.

## Usabilidad y accesibilidad
7. Todos los textos están en **español e inglés**.
8. Se ve bien en **modo claro y oscuro**.
9. Los botones principales miden al menos 44 × 44 px y los campos de formulario tienen etiqueta.

## Entrega
10. El trabajo está en GitHub, en un **commit que nombra la HU** (por ejemplo `feat(HU-04): …`).
11. El README y `docs/PRUEBAS.md` están actualizados.

> Si falta un solo punto, la tarjeta no pasa a "Terminado" en el tablero, aunque la funcionalidad "ya funcione".
