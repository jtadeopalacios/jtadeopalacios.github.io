/* FUNCIONES DEL SITIO: tema, menú, buscador, filtros, carruseles, visor, actividades y formulario.
   No hace falta tocar este archivo para publicar contenidos. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var raiz = document.documentElement;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- Tema claro u oscuro ----------
  $('#cambiarTema').addEventListener('click', function () {
    var actual = raiz.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var nuevo = actual === 'dark' ? 'light' : 'dark';
    raiz.setAttribute('data-theme', nuevo);
    try { localStorage.setItem('theme', nuevo); } catch (e) {}
  });

  // ---------- Menú ----------
  var menu = $('#menu'), abrirMenu = $('#abrirMenu');
  var ancho = window.matchMedia('(min-width: 1100px)');
  function alternarMenu(abrir) {
    menu.classList.toggle('abierto', abrir);
    document.body.classList.toggle('menu-abierto', abrir);
    abrirMenu.setAttribute('aria-expanded', abrir);
    abrirMenu.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Menú');
  }
  abrirMenu.addEventListener('click', function () { alternarMenu(!menu.classList.contains('abierto')); });
  // Luz que sigue al cursor sobre el menú
  menu.addEventListener('pointermove', function (e) {
    var r = menu.getBoundingClientRect();
    menu.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    menu.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  var grupos = $$('.grupo', menu);
  function abrirGrupo(g) {
    grupos.forEach(function (x) {
      x.classList.toggle('abierto', x === g);
      $('.menu-enlace', x).setAttribute('aria-expanded', x === g);
    });
  }
  grupos.forEach(function (g) {
    var espera;
    $('.menu-enlace', g).addEventListener('click', function () {
      // Con el ratón, el panel ya se abrió al pasar el cursor: el clic no debe cerrarlo
      var conRaton = g.dataset.raton === '1';
      abrirGrupo(g.classList.contains('abierto') && !conRaton ? null : g);
    });
    g.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || !ancho.matches) return;
      clearTimeout(espera); g.dataset.raton = '1'; abrirGrupo(g);
    });
    g.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || !ancho.matches) return;
      espera = setTimeout(function () { g.dataset.raton = ''; if (g.classList.contains('abierto')) abrirGrupo(null); }, 180);
    });
    g.addEventListener('focusout', function (e) {
      if (ancho.matches && e.relatedTarget && !g.contains(e.relatedTarget) && g.dataset.raton !== '1') abrirGrupo(null);
    });
  });
  document.addEventListener('click', function (e) { if (ancho.matches && !e.target.closest('.grupo')) abrirGrupo(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var abierto = $('.grupo.abierto', menu);
    if (abierto) { abrirGrupo(null); $('.menu-enlace', abierto).focus(); }
    if (menu.classList.contains('abierto')) { alternarMenu(false); abrirMenu.focus(); }
  });
  ancho.addEventListener('change', function () { alternarMenu(false); abrirGrupo(null); });

  // ---------- Ventanas (buscador y visor): se cierran con Escape, con el botón o pulsando fuera ----------
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-cerrar]') || (d.id === 'visor' && e.target.id === 'visorEscena')) d.close();
    });
  });

  // ---------- Buscador de todo el sitio ----------
  var buscador = $('#buscador'), campo = $('#buscarTexto'), estado = $('#buscarEstado'), lista = $('#buscarLista');
  var indice = null, pidiendo = null;
  function cargarIndice() {
    if (!pidiendo) {
      pidiendo = fetch('/buscador.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.n1 = norm(x.n); x.todo = norm([x.n, x.d, x.k, x.t].join(' ')); });
        indice = d;
      }).catch(function () { pidiendo = null; throw new Error('indice'); });
    }
    return pidiendo;
  }
  function marcar(texto, palabras) {
    // Resalta las coincidencias sin alterar tildes ni mayúsculas
    var base = '', mapa = [];
    Array.from(texto).forEach(function (c, i) { var n = norm(c); for (var k = 0; k < n.length; k++) mapa.push(i); base += n; });
    var letras = Array.from(texto), luz = [];
    palabras.forEach(function (p) {
      var i = base.indexOf(p);
      while (i !== -1) { for (var k = i; k < i + p.length; k++) luz[mapa[k]] = 1; i = base.indexOf(p, i + p.length); }
    });
    var h = '', dentro = false;
    letras.forEach(function (c, i) {
      if (luz[i] && !dentro) { h += '<mark>'; dentro = true; }
      if (!luz[i] && dentro) { h += '</mark>'; dentro = false; }
      h += esc(c);
    });
    return h + (dentro ? '</mark>' : '');
  }
  function buscar() {
    var q = norm(campo.value).trim();
    if (!q) { lista.innerHTML = ''; estado.textContent = 'Busca en la obra, los ensayos, el blog, las ponencias, los cursos y los premios.'; return; }
    if (!indice) { estado.textContent = 'Cargando…'; return; }
    var palabras = q.split(/\s+/).filter(function (p) { return p.length > 1 && !/^(de|la|el|los|las|en|del|un|una|y)$/.test(p); });
    if (!palabras.length) palabras = [q];
    var r = indice.filter(function (x) { return palabras.every(function (p) { return x.todo.indexOf(p) !== -1; }); });
    var orden = [], porTipo = {};
    r.forEach(function (x) { if (!porTipo[x.t]) { porTipo[x.t] = []; orden.push(x.t); } porTipo[x.t].push(x); });
    estado.textContent = r.length ? (r.length === 1 ? '1 resultado' : r.length + ' resultados') : 'Nada coincide con «' + campo.value.trim() + '». Prueba con un apellido o una sola palabra del título.';
    lista.innerHTML = orden.map(function (t) {
      return '<section><h3>' + esc(t) + '</h3>' + porTipo[t].sort(function (a, b) {
        return (b.n1.indexOf(palabras[0]) !== -1) - (a.n1.indexOf(palabras[0]) !== -1);
      }).map(function (x) {
        return '<a href="' + esc(x.u) + '"><b>' + marcar(x.n, palabras) + '</b><span>' + marcar(x.d, palabras) + '</span></a>';
      }).join('') + '</section>';
    }).join('');
    lista.scrollTop = 0;
  }
  function abrirBuscador(texto) {
    if (menu.classList.contains('abierto')) alternarMenu(false);
    if (!buscador.open) buscador.showModal();
    campo.value = texto || '';
    if (!texto) campo.focus();
    buscar();
    cargarIndice().then(buscar).catch(function () { estado.textContent = 'No se pudo abrir el índice. Revisa tu conexión y vuelve a intentarlo.'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-buscar]');
    if (b) { e.preventDefault(); abrirBuscador(b.dataset.buscar); }
  });
  campo.addEventListener('input', buscar);
  $('.buscador-campo').addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', lista); if (a) a.click(); });
  buscador.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); buscador.close(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var a = $$('a', lista), i = a.indexOf(document.activeElement);
    if (!a.length) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' && i <= 0) campo.focus(); else a[Math.min(a.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))].focus();
  });
  lista.addEventListener('click', function (e) { if (e.target.closest('a')) buscador.close(); });
  document.addEventListener('keydown', function (e) {
    var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.key === '/' && !escribiendo) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); abrirBuscador(''); }
  });

  // ---------- Filtros de Obra y Galería ----------
  $$('[data-filtros]').forEach(function (f) {
    var caja = document.getElementById(f.dataset.filtros), botones = $$('button', f);
    var items = $$('[data-grupo]', caja);
    botones.forEach(function (b) {
      var v = b.dataset.filtro;
      if (v && !items.some(function (i) { return i.dataset.grupo.split(' ').indexOf(v) !== -1; })) b.hidden = true;
      b.addEventListener('click', function () { aplicar(b); });
    });
    if (botones.filter(function (b) { return !b.hidden; }).length < 3) f.hidden = true;
    function aplicar(b) {
      botones.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      items.forEach(function (i) { i.hidden = !!b.dataset.filtro && i.dataset.grupo.split(' ').indexOf(b.dataset.filtro) === -1; });
    }
    // Enlaces directos a un filtro, por ejemplo /obra/#o-ediciones
    function porAncla() {
      var h = location.hash.slice(1), b = botones.filter(function (x) { return h && x.dataset.ancla === h; })[0];
      if (b) { aplicar(b); f.scrollIntoView({ block: 'center' }); }
    }
    porAncla(); window.addEventListener('hashchange', porAncla);
  });

  // ---------- Blog: búsqueda, categorías y etiquetas ----------
  (function () {
    var entrada = $('#blogBuscar');
    if (!entrada) return;
    var filas = $$('.entrada-fila'), cat = '', tag = '';
    function pulsado(sel, dato, valor) { $$(sel + ' button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset[dato] === valor); }); }
    function aplicar() {
      var q = norm(entrada.value).trim();
      filas.forEach(function (f) {
        f.hidden = !((!cat || f.dataset.cat === cat) && (!tag || f.dataset.tags.indexOf('|' + tag + '|') !== -1) && (!q || norm(f.textContent + ' ' + f.dataset.tags).indexOf(q) !== -1));
      });
      $$('.blog-anio').forEach(function (a) { a.hidden = !$$('.entrada-fila', a).some(function (f) { return !f.hidden; }); });
      $('#blogVacio').hidden = filas.some(function (f) { return !f.hidden; });
      pulsado('#blogCategorias', 'cat', cat); pulsado('#blogEtiquetas', 'tag', tag);
    }
    entrada.addEventListener('input', aplicar);
    $$('#blogCategorias button').forEach(function (b) { b.addEventListener('click', function () { cat = cat === b.dataset.cat ? '' : b.dataset.cat; aplicar(); }); });
    $$('#blogEtiquetas button').forEach(function (b) { b.addEventListener('click', function () { tag = tag === b.dataset.tag ? '' : b.dataset.tag; aplicar(); }); });
    $('#blogLimpiar').addEventListener('click', function () { cat = tag = entrada.value = ''; aplicar(); });
    // Enlaces del tipo /blog/#etiqueta/Pilar%20Dughi
    function porAncla() {
      var h = location.hash.slice(1);
      try { h = decodeURIComponent(h); } catch (e) {}
      if (h.indexOf('etiqueta/') === 0) { tag = h.slice(9); aplicar(); }
    }
    porAncla(); window.addEventListener('hashchange', porAncla);
  })();

  // En el celular, las pestañas de la página se desplazan hasta la actual
  var pestana = $('.hermanas [aria-current]');
  if (pestana) pestana.parentNode.scrollLeft = pestana.offsetLeft - 24;

  // ---------- Índice lateral de Ensayos ----------
  (function () {
    var enlaces = $$('.indice a');
    if (!enlaces.length || !('IntersectionObserver' in window)) return;
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) enlaces.forEach(function (a) { a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    $$('.refs').forEach(function (s) { ojo.observe(s); });
  })();

  // ---------- Carruseles: estante de portadas y citas ----------
  $$('.flechas').forEach(function (caja) {
    var pista = document.getElementById($('button', caja).getAttribute('aria-controls')), botones = $$('button', caja);
    function mover(s) { pista.scrollBy({ left: s * (pista.id === 'citasLista' ? pista.clientWidth : pista.clientWidth * .72), behavior: quieto ? 'auto' : 'smooth' }); }
    function ajustar() {
      botones[0].disabled = pista.scrollLeft < 8;
      botones[1].disabled = pista.scrollLeft > pista.scrollWidth - pista.clientWidth - 8;
    }
    botones.forEach(function (b) { b.addEventListener('click', function () { mover(+b.dataset.mover); }); });
    pista.addEventListener('scroll', function () { requestAnimationFrame(ajustar); }, { passive: true });
    window.addEventListener('resize', ajustar);
    ajustar();
  });

  // ---------- Videos de YouTube: el reproductor se carga solo al pulsar ----------
  function marcoYT(codigo, titulo) {
    return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(codigo) + '?autoplay=1&rel=0" title="' + esc(titulo || 'Video') +
      '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
  }
  $$('.video[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = document.createElement('div');
      d.className = 'video'; d.innerHTML = marcoYT(b.dataset.yt, b.getAttribute('aria-label').replace('Reproducir ', ''));
      b.replaceWith(d); $('iframe', d).focus();
    });
  });

  // ---------- Visor de fotos y videos ----------
  (function () {
    var visor = $('#visor'), escena = $('#visorEscena'), items = [], n = 0;
    function mostrar(i) {
      n = (i + items.length) % items.length;
      var d = items[n].dataset;
      var h = d.youtube ? marcoYT(d.youtube, d.titulo) : d.video ? '<video src="' + esc(d.video) + '" controls autoplay playsinline></video>' : '<img src="' + esc(d.foto) + '" alt="' + esc(d.titulo) + '">';
      escena.innerHTML = h + '<p><b>' + esc(d.titulo) + '</b>' + esc(d.detalle || '') + (items.length > 1 ? (d.detalle ? ' ' : '') + '(' + (n + 1) + ' de ' + items.length + ')' : '') + '</p>';
      $('.previo', visor).hidden = $('.proximo', visor).hidden = items.length < 2;
    }
    $$('[data-visor]').forEach(function (g) {
      $$('button', g).forEach(function (b) {
        b.addEventListener('click', function () {
          items = $$('button', g).filter(function (x) { return !x.hidden; });
          mostrar(items.indexOf(b)); visor.showModal();
        });
      });
    });
    $('.previo', visor).addEventListener('click', function () { mostrar(n - 1); });
    $('.proximo', visor).addEventListener('click', function () { mostrar(n + 1); });
    visor.addEventListener('keydown', function (e) {
      if (items.length < 2) return;
      if (e.key === 'ArrowLeft') mostrar(n - 1);
      if (e.key === 'ArrowRight') mostrar(n + 1);
    });
    var x0 = null;
    escena.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    escena.addEventListener('touchend', function (e) {
      var dx = x0 === null ? 0 : e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50 && items.length > 1) mostrar(n + (dx < 0 ? 1 : -1));
    });
    visor.addEventListener('close', function () { escena.innerHTML = ''; });
  })();

  // ---------- Actividades: las futuras pasan solas a «Próximas» ----------
  (function () {
    var h = new Date(), hoy = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2);
    var prox = $('#proximas');
    if (prox) $$('#realizadas .evento').filter(function (e) { return e.dataset.fin >= hoy; })
      .sort(function (a, b) { return a.dataset.ini < b.dataset.ini ? -1 : 1; }).forEach(function (e) { prox.appendChild(e); });
    var acto = $('#actoPortada');
    if (acto) {
      var fut = $$('li', acto).filter(function (e) { return e.dataset.fin >= hoy; }).sort(function (a, b) { return a.dataset.ini < b.dataset.ini ? -1 : 1; })[0];
      if (fut) { fut.classList.add('visible'); var t = $('#nov-act'); t.textContent = t.dataset.proxima; }
    }
  })();

  // ---------- Copiar enlace, correo o referencia ----------
  function copiar(b, texto) {
    var antes = b.textContent;
    function aviso(t) { b.textContent = t; setTimeout(function () { b.textContent = antes; }, 2200); }
    (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(function () { aviso('Copiado'); }, function () {
      var a = document.createElement('textarea');
      a.value = texto; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove(); aviso(ok ? 'Copiado' : 'No se pudo copiar');
    });
  }
  $$('[data-copiar]').forEach(function (b) { b.addEventListener('click', function () { copiar(b, b.dataset.copiar); }); });
  $$('[data-copiar-ref]').forEach(function (b) {
    b.addEventListener('click', function () { copiar(b, $('.ref-texto', b.closest('.ref')).textContent.replace(/\s+/g, ' ').trim()); });
  });

  // ---------- PDF adjunto de una entrada ----------
  var pdf = $('#verPdf');
  if (pdf) pdf.addEventListener('click', function () {
    var caja = $('#cajaPdf');
    if (caja.innerHTML) { caja.innerHTML = ''; pdf.textContent = 'Leer aquí'; }
    else { caja.innerHTML = '<iframe class="marco-pdf" src="' + esc(pdf.dataset.archivo) + '" title="Documento PDF"></iframe>'; pdf.textContent = 'Ocultar'; }
  });

  // ---------- Formulario de contacto ----------
  var f = $('#formulario');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (f._honey.value) return;
    var st = $('#formEstado'), btn = $('button[type="submit"]', f), datos = {};
    new FormData(f).forEach(function (v, k) { datos[k] = v; });
    btn.disabled = true; st.className = 'formulario-estado'; st.textContent = 'Enviando…';
    fetch('https://formsubmit.co/ajax/' + f.dataset.email, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(datos)
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (String(r.success) !== 'true') throw new Error(r.message || 'error');
      st.className = 'formulario-estado bien'; st.textContent = 'Comentario enviado. Gracias por escribir.'; f.reset();
    }).catch(function (err) {
      // Si el envío directo falla, se ofrece Gmail con el mensaje ya escrito
      var cuerpo = 'Nombre: ' + datos.nombre + '\nCorreo: ' + datos.correo + '\n\n' + datos.comentario;
      var gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(f.dataset.email) + '&su=' + encodeURIComponent('Comentario desde tu página web') + '&body=' + encodeURIComponent(cuerpo);
      st.className = 'formulario-estado mal';
      st.innerHTML = 'No se pudo enviar desde aquí. <a href="' + gmail + '" target="_blank" rel="noopener">Envíalo con Gmail</a>: tu mensaje ya estará escrito.' +
        (/activ/i.test(err && err.message) ? ' (Aviso para el administrador: el formulario aún no está activado en FormSubmit.)' : '');
    }).then(function () { btn.disabled = false; });
  });
})();
