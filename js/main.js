/* ==========================================================================
   The City FILE.VLC — Interacciones comunes
   1. Menú lateral desplegable
   2. Aparición de secciones al hacer scroll
   3. Barra fija inferior
   4. Año del footer
   ========================================================================== */

document.documentElement.classList.add("js");

/* 1. Menú lateral --------------------------------------------------------- */
function iniciarMenu() {
  const menu = document.querySelector("[data-menu]");
  const abrir = document.querySelector("[data-menu-abrir]");
  if (!menu || !abrir) return;

  const cerrarBotones = menu.querySelectorAll("[data-menu-cerrar]");
  const panel = menu.querySelector(".menu-lateral__panel");

  const enfocables = () =>
    panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');

  function abrirMenu() {
    menu.classList.add("esta-abierto");
    menu.removeAttribute("inert");
    abrir.setAttribute("aria-expanded", "true");
    document.body.classList.add("sin-scroll");
    enfocables()[0]?.focus();
  }

  function cerrarMenu() {
    menu.classList.remove("esta-abierto");
    menu.setAttribute("inert", "");
    abrir.setAttribute("aria-expanded", "false");
    document.body.classList.remove("sin-scroll");
    abrir.focus();
  }

  abrir.addEventListener("click", abrirMenu);
  cerrarBotones.forEach((boton) => boton.addEventListener("click", cerrarMenu));

  // Los enlaces internos (#rutas…) cierran el menú al navegar
  panel.querySelectorAll('a[href^="#"]').forEach((enlace) => enlace.addEventListener("click", cerrarMenu));

  menu.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") cerrarMenu();

    // Mantiene el foco dentro del panel mientras está abierto
    if (evento.key === "Tab") {
      const lista = enfocables();
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    }
  });
}

/* 2. Aparición al hacer scroll -------------------------------------------- */
function iniciarApariciones() {
  const elementos = document.querySelectorAll(".aparecer");
  if (!elementos.length) return;

  if (!("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("esta-visible"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("esta-visible");
          observador.unobserve(entrada.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px" }
  );

  elementos.forEach((el) => observador.observe(el));
}

/* 3. Barra fija inferior --------------------------------------------------
   Aparece cuando los botones de la portada ya no se ven y se oculta al llegar
   a la llamada final (allí ya está el mismo botón). Mientras está oculta es
   «inert»: no se puede enfocar con el teclado. */
function iniciarBarraFija() {
  const barra = document.querySelector("[data-barra-fija]");
  const portada = document.querySelector(".portada__acciones");
  const final = document.querySelector("[data-cta-final]");
  if (!barra || !portada || !("IntersectionObserver" in window)) return;

  let portadaVisible = true;
  let finalVisible = false;

  const actualizar = () => {
    const mostrar = !portadaVisible && !finalVisible;
    barra.classList.toggle("esta-visible", mostrar);
    barra.toggleAttribute("inert", !mostrar);
  };

  new IntersectionObserver(([entrada]) => {
    portadaVisible = entrada.isIntersecting || entrada.boundingClientRect.top > 0;
    actualizar();
  }).observe(portada);

  if (final) {
    new IntersectionObserver(([entrada]) => {
      finalVisible = entrada.isIntersecting;
      actualizar();
    }).observe(final);
  }
}

/* 4. Año del footer -------------------------------------------------------- */
function iniciarAnio() {
  document.querySelectorAll("[data-anio]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

/* --------------------------------------------------------------------------
   5. Animación «del caos al archivo»: al ver la escena, las fotos del carrete
      se ordenan solas; el botón permite deshacer y repetir.
   -------------------------------------------------------------------------- */
function iniciarCaos() {
  const escena = document.querySelector('[data-caos]');
  const boton = document.querySelector('[data-caos-boton]');
  if (!escena || !boton) return;

  const ordenar = (ordenado) => {
    escena.classList.toggle('esta-ordenado', ordenado);
    boton.setAttribute('aria-pressed', String(ordenado));
    boton.textContent = ordenado ? 'Volver al caos' : 'Ordenar mis fotos';
  };

  boton.addEventListener('click', () => {
    ordenar(!escena.classList.contains('esta-ordenado'));
  });

  // La primera vez que la escena entra en pantalla, se ordena sola tras un momento
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas[0].isIntersecting) return;
      observador.disconnect();
      setTimeout(() => ordenar(true), 1200);
    }, { threshold: 0.6 });
    observador.observe(escena);
  }
}

iniciarMenu();
iniciarApariciones();
iniciarBarraFija();
iniciarAnio();
iniciarCaos();
