/* ==========================================================================
   The City FILE.VLC — Interacciones comunes
   1. Menú lateral desplegable
   2. Aparición de secciones al hacer scroll
   3. Barra fija inferior
   4. Año del footer
   5. Animación «del caos al archivo»
   6. Tarjeta de portada que se puede coger y lanzar
   7. Al recargar la portada, volver arriba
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

/* --------------------------------------------------------------------------
   6. Tarjeta de portada que se puede coger y lanzar (desde 768 px)
      - Ratón: se coge desde cualquier punto (menos botones y enlaces); al
        pasar el cursor se inclina un poco en 3D hacia él.
      - Táctil: se coge desde la cinta adhesiva, para no bloquear el scroll.
      - Al soltar sigue con la inercia del gesto, rebota en los bordes de la
        portada y queda un poco torcida, como un papel. Doble clic: vuelve.
   -------------------------------------------------------------------------- */
function iniciarTarjetaPortada() {
  const tarjeta = document.querySelector("[data-tarjeta-movil]");
  const portada = document.querySelector(".portada");
  if (!tarjeta || !portada) return;

  const grande = matchMedia("(min-width: 768px)");
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
  const limitar = (n, min, max) => Math.min(Math.max(n, min), max);

  let x = 0, y = 0;            // desplazamiento actual (px)
  let vx = 0, vy = 0;          // velocidad (px por fotograma)
  let giro = 0, reposo = 0;    // giro actual y giro al quedar quieta
  let inclX = 0, inclY = 0, metaX = 0, metaY = 0; // inclinación 3D al pasar el cursor
  let escala = 1;
  let cogida = null;           // gesto en curso
  let volviendo = false;       // doble clic: vuelve a su sitio
  let bucle = null;

  const actualizarEstado = () => {
    tarjeta.toggleAttribute("data-tarjeta-lista", grande.matches);
    if (!grande.matches) {
      cancelAnimationFrame(bucle);
      bucle = null;
      cogida = null;            // si se estaba arrastrando, el gesto termina aquí
      volviendo = false;
      reposo = 0;
      tarjeta.classList.remove("esta-cogida");
      x = y = vx = vy = giro = inclX = inclY = metaX = metaY = 0;
      escala = 1;
      tarjeta.style.transform = "";
    }
  };
  actualizarEstado();
  grande.addEventListener("change", actualizarEstado);

  /** Hasta dónde se puede mover sin salir de la portada (ni meterse bajo el header). */
  function limites() {
    const p = portada.getBoundingClientRect();
    const r = tarjeta.getBoundingClientRect();
    const izquierda = r.left + r.width / 2 - x - tarjeta.offsetWidth / 2;
    const arriba = r.top + r.height / 2 - y - tarjeta.offsetHeight / 2;
    const margen = 16;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--alto-header")) || 80;
    // La nota «¡Muéveme!» sobresale arriba a la derecha: que tampoco se corte
    const pista = tarjeta.querySelector(".portada__pista");
    const sobraDerecha = pista ? Math.max(0, pista.offsetLeft + pista.offsetWidth - tarjeta.offsetWidth) + 8 : 0;
    const sobraArriba = pista ? Math.max(0, -pista.offsetTop) + 8 : 0;
    return {
      minX: p.left + margen - izquierda,
      maxX: p.right - margen - sobraDerecha - tarjeta.offsetWidth - izquierda,
      minY: p.top + header + margen + sobraArriba - arriba,
      maxY: p.bottom - margen - tarjeta.offsetHeight - arriba,
    };
  }

  function arrancar() {
    // En móvil la tarjeta no se mueve: nunca se arranca la animación
    if (!bucle && grande.matches) bucle = requestAnimationFrame(paso);
  }

  function paso() {
    if (!grande.matches) {
      actualizarEstado();
      return;
    }
    const l = limites();

    if (cogida) {
      // Sigue al puntero con un pelín de retraso (se nota el «peso»)
      x += (cogida.px - cogida.dx - x) * 0.45;
      y += (cogida.py - cogida.dy - y) * 0.45;
      x = limitar(x, l.minX, l.maxX);
      y = limitar(y, l.minY, l.maxY);
      vx *= 0.85; // si el puntero se para, la velocidad se apaga
      vy *= 0.85;
    } else if (volviendo) {
      x += -x * 0.14;
      y += -y * 0.14;
      if (Math.hypot(x, y) < 0.5) { x = y = 0; volviendo = false; }
    } else {
      // Inercia con rozamiento y rebote en los bordes
      x += vx;
      y += vy;
      vx *= 0.93;
      vy *= 0.93;
      if (x < l.minX) { x = l.minX; vx = -vx * 0.5; }
      if (x > l.maxX) { x = l.maxX; vx = -vx * 0.5; }
      if (y < l.minY) { y = l.minY; vy = -vy * 0.5; }
      if (y > l.maxY) { y = l.maxY; vy = -vy * 0.5; }
    }

    const rapida = Math.hypot(vx, vy) > 0.6;
    const giroMeta = cogida || rapida ? limitar(vx * 0.9, -14, 14) : (volviendo ? 0 : reposo);
    giro += (giroMeta - giro) * 0.15;
    inclX += (metaX - inclX) * 0.12;
    inclY += (metaY - inclY) * 0.12;
    const escalaMeta = cogida ? 1.04 : 1;
    escala += (escalaMeta - escala) * 0.2;

    tarjeta.style.transform =
      `perspective(1000px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
      `rotate(${giro.toFixed(2)}deg) rotateX(${inclX.toFixed(2)}deg) rotateY(${inclY.toFixed(2)}deg) scale(${escala.toFixed(4)})`;

    const quieta = !cogida && !volviendo
      && Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05
      && Math.abs(giroMeta - giro) < 0.05
      && Math.abs(metaX - inclX) < 0.05 && Math.abs(metaY - inclY) < 0.05
      && Math.abs(escalaMeta - escala) < 0.001;
    bucle = quieta ? null : requestAnimationFrame(paso);
  }

  tarjeta.addEventListener("pointerdown", (evento) => {
    if (!grande.matches || evento.button !== 0) return;
    if (evento.target.closest("a, button")) return;
    const enCinta = evento.target.closest("[data-tarjeta-asa]");
    if (evento.pointerType !== "mouse" && !enCinta) return;

    evento.preventDefault();
    tarjeta.setPointerCapture(evento.pointerId);
    cogida = {
      id: evento.pointerId,
      dx: evento.clientX - x, dy: evento.clientY - y,
      px: evento.clientX, py: evento.clientY,
      t: performance.now(),
    };
    vx = vy = 0;
    volviendo = false;
    metaX = metaY = 0;
    tarjeta.classList.add("esta-cogida", "ya-movida");
    arrancar();
  });

  tarjeta.addEventListener("pointermove", (evento) => {
    if (cogida && evento.pointerId === cogida.id) {
      const ahora = performance.now();
      const dt = Math.max(1, ahora - cogida.t);
      // Velocidad del gesto, suavizada, en px por fotograma (16 ms)
      vx = vx * 0.4 + ((evento.clientX - cogida.px) / dt) * 16 * 0.6;
      vy = vy * 0.4 + ((evento.clientY - cogida.py) / dt) * 16 * 0.6;
      cogida.px = evento.clientX;
      cogida.py = evento.clientY;
      cogida.t = ahora;
      arrancar();
      return;
    }
    // Inclinación 3D hacia el cursor (solo ratón)
    if (!cogida && evento.pointerType === "mouse" && grande.matches && !sinMovimiento.matches) {
      const r = tarjeta.getBoundingClientRect();
      metaY = ((evento.clientX - r.left) / r.width - 0.5) * 8;
      metaX = -((evento.clientY - r.top) / r.height - 0.5) * 8;
      arrancar();
    }
  });

  tarjeta.addEventListener("pointerleave", () => {
    metaX = metaY = 0;
    if (grande.matches) arrancar();
  });

  const soltar = (evento) => {
    if (!cogida || evento.pointerId !== cogida.id) return;
    cogida = null;
    tarjeta.classList.remove("esta-cogida");
    reposo = Math.random() * 4 - 2; // queda un poco torcida
    if (sinMovimiento.matches) vx = vy = 0;
    // Límite de velocidad para que no salga disparada
    vx = limitar(vx, -40, 40);
    vy = limitar(vy, -40, 40);
    arrancar();
  };
  tarjeta.addEventListener("pointerup", soltar);
  tarjeta.addEventListener("pointercancel", soltar);
  tarjeta.addEventListener("lostpointercapture", soltar);

  tarjeta.addEventListener("dblclick", (evento) => {
    if (!grande.matches || evento.target.closest("a, button")) return;
    vx = vy = 0;
    reposo = 0;
    volviendo = true;
    arrancar();
  });

  // Si cambia el tamaño de la ventana, que no se quede fuera
  addEventListener("resize", () => {
    if (grande.matches && (x || y)) arrancar();
  });
}

/* 7. Recargar la portada: siempre desde arriba ----------------------------
   Tras pulsar «Rutas» la dirección termina en #rutas y, al recargar, el
   navegador volvía a esa sección. Solo actúa al recargar: los enlaces del menú
   y el botón Atrás funcionan como siempre. */
function iniciarRecarga() {
  if (!document.querySelector(".portada")) return;
  if (performance.getEntriesByType("navigation")[0]?.type !== "reload") return;

  const arriba = () => scrollTo({ top: 0, behavior: "instant" });
  history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  arriba();
  addEventListener("load", arriba, { once: true });
  // Se reactiva al salir (no antes: el navegador recuperaría la posición),
  // para que el botón Atrás devuelva al punto donde estabas
  addEventListener("pagehide", () => { history.scrollRestoration = "auto"; });
}

iniciarRecarga();
iniciarMenu();
iniciarApariciones();
iniciarBarraFija();
iniciarAnio();
iniciarCaos();
iniciarTarjetaPortada();
