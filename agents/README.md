# Agentes del proyecto

Definición de los agentes (roles de IA) que han trabajado en el proyecto. Cada agente tiene un archivo con su función, entradas, salidas, reglas y límites. Todos están coordinados por el **orquestador** y supervisados por el alumno, que revisa y decide el resultado final.

| Agente | Archivo | Función |
|---|---|---|
| Orquestador | [orquestador.md](orquestador.md) | Planifica, reparte tareas y mantiene el `PLAN.md` |
| Diseñador | [disenador.md](disenador.md) | Traduce el Figma de la PEC 3 a design tokens |
| Maquetador HTML | [maquetador-html.md](maquetador-html.md) | Estructura semántica de las páginas |
| Estilista CSS | [estilista-css.md](estilista-css.md) | Estilos, componentes y layout |
| Desarrollador JS | [desarrollador-js.md](desarrollador-js.md) | Interacciones |
| Revisor QA | [revisor-qa.md](revisor-qa.md) | Responsive, accesibilidad y validación |

Herramienta: Claude Code (modelo Claude Opus 5.5). Los agentes son roles definidos con prompts; el alumno valida cada entrega.
