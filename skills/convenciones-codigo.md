# Skill: Convenciones de código

**Cuándo:** siempre que se escribe o se corrige código.

## Estructura de carpetas
```
/
├── index.html y resto de páginas
├── css/   variables.css, base.css, layout.css, components.css
├── js/    main.js
├── img/   imágenes optimizadas (WebP/JPG)
├── agents/  skills/
└── PLAN.md  README.md
```

## HTML
- Indentación de 2 espacios, atributos entre comillas dobles.
- Semántica antes que `div`. Sin estilos ni scripts en línea.

## CSS
- Orden: variables → reset/base → layout → componentes → utilidades → media queries.
- Clases en BEM (`card`, `card__title`, `card--featured`).
- Colores, tipografías y espaciados solo mediante variables.

## JS
- `const`/`let`, sin `var`. Funciones pequeñas con nombres claros.
- Script cargado con `defer`.

## Git
- Commits pequeños en presente: `Añade página de eventos`, `Corrige menú en móvil`.
