# Skill: Responsive a detalle

**Cuándo:** al terminar cada página y antes de la entrega. La aplica el Revisor QA.

**Breakpoints:** mobile first. Base 375 px, `min-width: 768px` (tablet), `min-width: 1024px` (escritorio), comprobación extra en 1440 px.

## Ajustes a revisar

### Layout
- [ ] No hay scroll horizontal en ningún ancho (320 px incluido).
- [ ] Las rejillas pasan de 1 → 2 → 3/4 columnas de forma natural (`grid-template-columns: repeat(auto-fit, minmax(…))`).
- [ ] Los contenedores tienen `max-width` y padding lateral en móvil.

### Navegación
- [ ] El menú se convierte en menú hamburguesa en móvil y funciona con teclado.
- [ ] El logo y el botón del menú no se solapan.
- [ ] El menú abierto no queda tapado ni corta contenido.

### Tipografía
- [ ] Tamaños fluidos con `clamp()` en títulos.
- [ ] Ningún título largo se desborda (`overflow-wrap: break-word`).
- [ ] Longitud de línea legible (máx. ~70 caracteres).

### Imágenes y multimedia
- [ ] `max-width: 100%; height: auto;` en todas las imágenes.
- [ ] `object-fit: cover` en imágenes de tarjetas y hero para que no se deformen.
- [ ] `aspect-ratio` definido para evitar saltos de layout.
- [ ] Mapas, iframes y vídeos se adaptan al ancho.

### Componentes
- [ ] Botones y enlaces táctiles de al menos 44 × 44 px.
- [ ] Tarjetas con la misma altura en una fila; textos que no se cortan.
- [ ] Formularios: campos al 100 % de ancho en móvil, `font-size` ≥ 16 px (evita el zoom en iOS).
- [ ] Tablas con scroll horizontal propio o reconvertidas en bloques en móvil.
- [ ] Footer: columnas apiladas en móvil, enlaces con espacio suficiente.

### Hero / cabeceras
- [ ] El texto sobre imagen se lee en todos los tamaños (capa oscura o degradado).
- [ ] La altura del hero no tapa todo el contenido en móvil horizontal.

## Cómo se comprueba
Herramientas de desarrollador del navegador (modo dispositivo) en 320, 375, 768, 1024 y 1440 px, en vertical y horizontal. Cada fallo encontrado y su corrección se anota en `PLAN.md`.
