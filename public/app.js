'use strict';
(() => {
  const T = window.TIENDA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const EMOJI = { papeleria: '✏️', bisuteria: '💎', novedades: '🎁', jugueteria: '🧸' };
  const CAT = { inicio: 'Inicio', todos: 'Todos los productos', papeleria: 'Papelería', bisuteria: 'Bisutería', novedades: 'Novedades', jugueteria: 'Juguetería', ofertas: '🔥 Ofertas' };
  // K_ADMIN solo es una marca ("1"); la sesión real vive en una cookie HttpOnly que el JS no puede leer.
  const K_CART = 'chispita_carrito', K_CLIENT = 'chispita_cliente', K_ADMIN = 'chispita_admin';
  // Cambia LEGAL_VER cuando cambien términos o aviso de forma importante: se pide aceptar de nuevo.
  const LEGAL_VER = '2026-12-19';

  const state = { q: '', cat: 'inicio', page: 0, pages: 1, loading: false, req: 0, known: new Map(), admin: false };
  const isAdmin = () => state.admin;

  // ---------- API ----------
  async function api(path, { method = 'GET', body, raw, type } = {}) {
    const headers = {};
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (raw) headers['content-type'] = type;
    const res = await fetch(path, { method, headers, credentials: 'same-origin', body: raw || (body !== undefined ? JSON.stringify(body) : undefined) });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && state.admin && !path.endsWith('/login') && !path.endsWith('/pin')) {
      setAdmin(false);
      toast('Tu sesión de administrador expiró. Vuelve a entrar.', true);
    }
    if (!res.ok) { const e = new Error(data.error || 'Error de conexión'); e.status = res.status; throw e; }
    return data;
  }

  // ---------- Toasts ----------
  function toast(msg, err = false, action) {
    const el = document.createElement('div');
    el.className = 'toast' + (err ? ' err' : '');
    el.textContent = msg;
    if (action) {
      const b = document.createElement('button');
      b.className = 'btn btn-sm btn-ghost'; b.textContent = action.label;
      b.onclick = () => { action.fn(); el.remove(); };
      el.append(b);
    }
    $('#toasts').append(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, action ? 5000 : 2600);
  }

  // ---------- Tarjetas ----------
  const thumb = (p) => p.imagen
    ? `<img src="${esc(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy" decoding="async">`
    : `<div class="ph" aria-hidden="true">${EMOJI[p.categoria] || '✨'}</div>`;

  function tags(p) {
    const t = [];
    if (!p.disponible) t.push('<span class="tag tag-dark">AGOTADO</span>');
    else if (p.descuento_pct > 0) t.push(`<span class="tag">-${p.descuento_pct}% OFF</span>`, '<span class="tag tag-dark">OFERTA</span>');
    if (isAdmin() && p.destacado) t.push('<span class="tag tag-star">⭐</span>');
    return t.length ? `<div class="tags">${t.join('')}</div>` : '';
  }

  const prices = (p) => p.precio_final < p.precio
    ? `<span class="price sale">${money(p.precio_final)}</span><span class="old">${money(p.precio)}</span>`
    : `<span class="price">${money(p.precio)}</span>`;

  function cardHTML(p) {
    const admin = isAdmin() ? `<div class="admin-actions">
        <button class="btn btn-ghost" data-act="edit">✏️ Editar</button>
        <button class="btn btn-ghost" data-act="toggle">${p.disponible ? 'Agotado' : 'Disponible'}</button>
        <button class="btn btn-ghost" data-act="del" aria-label="Eliminar">🗑</button></div>` : '';
    return `<article class="card-p${p.disponible ? '' : ' soldout'}" data-codigo="${esc(p.codigo)}">
      <div class="thumb">${thumb(p)}${tags(p)}</div>
      <div class="body-p">
        <span class="code">${esc(p.codigo)}</span>
        <h3 class="name-p">${esc(p.nombre)}</h3>
        <div class="prices">${prices(p)}</div>
        <button class="btn add" data-act="add" ${p.disponible ? '' : 'disabled'}>${p.disponible ? 'Agregar 🛒' : 'Agotado'}</button>
        ${admin}
      </div></article>`;
  }

  // ---------- Catálogo con carga por bloques ----------
  async function loadPage(reset = false) {
    actualizarVista();
    if (enInicio()) { if (reset) { state.req++; loadHome(); } return; }
    if (reset) { state.page = 0; state.pages = 1; }
    if (state.loading && !reset) return;
    if (state.page >= state.pages) return;
    const id = ++state.req;
    state.loading = true;
    const grid = $('#grid');
    if (reset) { grid.innerHTML = '<div class="skeleton"></div>'.repeat(6); $('#state').hidden = true; }
    try {
      const params = new URLSearchParams({ q: state.q, cat: state.cat, page: state.page + 1, limit: T.productosPorPagina });
      const data = await api('/api/products?' + params);
      if (id !== state.req) return;
      if (reset) grid.innerHTML = '';
      data.items.forEach((p) => state.known.set(p.codigo, p));
      grid.insertAdjacentHTML('beforeend', data.items.map(cardHTML).join(''));
      state.page = data.page; state.pages = data.pages;
      $('#catalogTitle').textContent = state.q ? `Resultados para “${state.q}”` : CAT[state.cat];
      $('#catalogCount').textContent = data.total ? `${data.total} artículo${data.total === 1 ? '' : 's'}` : '';
      const st = $('#state');
      st.hidden = data.total > 0;
      st.textContent = state.cat === 'ofertas' && !state.q ? 'Por ahora no hay ofertas activas. ¡Vuelve pronto! ✨' : 'No encontramos productos con esa búsqueda. Prueba con otra palabra o código.';
      $('#btnMore').hidden = state.page >= state.pages;
    } catch (e) {
      if (id !== state.req) return;
      if (reset) grid.innerHTML = '';
      const st = $('#state');
      st.hidden = false;
      st.innerHTML = 'No se pudo cargar el catálogo. <button class="linkish" id="retry">Reintentar</button>';
      $('#retry').onclick = () => loadPage(true);
    } finally {
      if (id === state.req) state.loading = false;
    }
  }

  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && state.page > 0) loadPage();
  }, { rootMargin: '600px' }).observe($('#sentinel'));
  $('#btnMore').onclick = () => loadPage();

  const onSearch = debounce(() => {
    state.q = $('#q').value.trim();
    document.body.classList.toggle('searching', !!state.q);
    loadPage(true);
  }, 250);
  $('#q').addEventListener('input', onSearch);
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#q').blur(); } });

  function setCat(cat) {
    state.cat = cat;
    $$('.chip').forEach((c) => c.classList.toggle('active', c.dataset.cat === cat));
    loadPage(true);
  }
  $('#chips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) setCat(c.dataset.cat); });

  // ---------- Inicio: anuncios, recomendados y "también vieron" ----------
  const enInicio = () => state.cat === 'inicio' && !state.q;
  function actualizarVista() { document.body.classList.toggle('home', enInicio()); }

  // 6 a 15 productos según el ancho de la pantalla (3 filas completas, sin saturar).
  function columnasInicio() {
    const w = $('#recGrid').clientWidth || Math.min(1200, innerWidth) - 32;
    return Math.max(2, Math.min(5, Math.floor((w + 14) / (165 + 14))));
  }
  let homeReq = 0, homeCols = 0;
  async function loadHome() {
    const id = ++homeReq;
    const cols = columnasInicio(), n = Math.max(6, Math.min(15, cols * 3));
    homeCols = cols;
    const rec = $('#recGrid');
    rec.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    rec.innerHTML = '<div class="skeleton"></div>'.repeat(n);
    try {
      const [{ items }, pop] = await Promise.all([
        api(`/api/products?cat=inicio&limit=${n}`),
        api('/api/products?cat=populares&limit=30').catch(() => ({ items: [] })),
      ]);
      if (id !== homeReq) return;
      items.forEach((p) => state.known.set(p.codigo, p));
      rec.innerHTML = items.map(cardHTML).join('');
      // Lo que más agregan al carrito, sin repetir lo que ya está en Recomendados.
      // Si todavía hay pocos datos (menos de 4), la fila no se muestra.
      const vistos = new Set(items.map((p) => p.codigo));
      let also = pop.items.filter((p) => !vistos.has(p.codigo)).slice(0, 10);
      if (also.length < 4) also = [];
      also.forEach((p) => state.known.set(p.codigo, p));
      $('#alsoTrack').innerHTML = also.map((p) => `<div class="slide" data-codigo="${esc(p.codigo)}">
          <div class="thumb">${thumb(p)}${tags(p)}</div>
          <div class="info"><div class="name">${esc(p.nombre)}</div><div class="prices">${prices(p)}</div>
          <button class="btn btn-sm add" data-act="add" ${p.disponible ? '' : 'disabled'}>Agregar 🛒</button></div></div>`).join('');
      $('#homeRec').hidden = !items.length;
      $('#homeAlso').hidden = !also.length;
      $('#homeAll').hidden = false;
    } catch {
      if (id !== homeReq) return;
      rec.innerHTML = '<p class="muted">No se pudieron cargar los productos. <button class="linkish" id="homeRetry">Reintentar</button></p>';
      $('#homeRetry').addEventListener('click', loadHome);
    }
  }
  $('#recShuffle').onclick = loadHome;
  $('#homeCats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { setCat(b.dataset.cat); scrollTo({ top: 0, behavior: 'smooth' }); } });
  $('#btnAll').onclick = () => { setCat('todos'); scrollTo({ top: 0, behavior: 'smooth' }); };
  addEventListener('resize', debounce(() => { if (enInicio() && columnasInicio() !== homeCols) loadHome(); }, 400));

  // ¿Está abierta la tienda ahora? (hora de Mérida)
  const hora12 = (h) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'a.m.' : 'p.m.'}`;
  function anuncioHorario() {
    const H = T.horarioSemana;
    if (!H) return null;
    const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Merida' }));
    const d = ahora.getDay(), h = ahora.getHours() + ahora.getMinutes() / 60;
    const [abre, cierra] = H[d];
    if (h >= abre && h < cierra) {
      return { emoji: '🕐', kicker: 'ABIERTO AHORA', titulo: '¡Te esperamos!', texto: `Hoy abrimos hasta las ${hora12(cierra)}. ${T.direccion}`, boton: 'Cómo llegar', url: T.mapa, tono: 'noche' };
    }
    const hoyAntes = h < abre;
    const sig = hoyAntes ? abre : H[(d + 1) % 7][0];
    return { emoji: '🌙', kicker: 'AHORITA ESTAMOS CERRADOS', titulo: `Abrimos ${hoyAntes ? 'hoy' : 'mañana'} a las ${hora12(sig)}`, texto: 'Arma tu pedido y envíalo por WhatsApp: te contestamos al abrir.', boton: 'Ver productos', ir: 'todos', tono: 'noche' };
  }

  let ads = [], adIdx = 0, adTimer = null, adPausa = false, adReanudar = null;
  function renderAds() {
    const extra = T.anuncios || [];
    ads = [state.promoAd, ...extra.slice(0, 2), anuncioHorario(), ...extra.slice(2)].filter(Boolean);
    $('#adsTrack').innerHTML = ads.map((a, i) => `<article class="ad ad-${esc(a.tono || 'fucsia')}" role="group" aria-roledescription="anuncio" aria-label="${i + 1} de ${ads.length}">
        <div class="ad-text">
          ${a.kicker ? `<p class="ad-kicker">${esc(a.kicker)}</p>` : ''}
          <h3>${esc(a.titulo)}</h3>
          <p>${esc(a.texto)}</p>
          ${a.boton ? `<button class="btn btn-light btn-sm" data-ad="${i}">${esc(a.boton)} →</button>` : ''}
        </div>
        <div class="ad-art" aria-hidden="true"><span class="ad-emoji">${esc(a.emoji || '✨')}</span><i class="sp s1">✦</i><i class="sp s2">✦</i><i class="sp s3">✧</i></div>
      </article>`).join('');
    $('#adsDots').innerHTML = ads.map((_, i) => `<button role="tab" aria-label="Anuncio ${i + 1}" data-dot="${i}"></button>`).join('');
    irAnuncio(Math.min(adIdx, ads.length - 1), false);
    clearInterval(adTimer);
    if (ads.length > 1) adTimer = setInterval(() => { if (!adPausa && enInicio() && !document.hidden) irAnuncio((adIdx + 1) % ads.length); }, 5500);
  }
  function marcarPunto(i) { $$('#adsDots button').forEach((b, j) => b.setAttribute('aria-selected', String(j === i))); }
  function irAnuncio(i, suave = true) {
    adIdx = i;
    const track = $('#adsTrack');
    track.scrollTo({ left: i * track.clientWidth, behavior: suave && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
    marcarPunto(i);
  }
  $('#adsTrack').addEventListener('scroll', debounce(() => {
    const t = $('#adsTrack'), i = Math.round(t.scrollLeft / t.clientWidth);
    if (i !== adIdx) { adIdx = i; marcarPunto(i); }
  }, 80));
  const pausarAds = () => { adPausa = true; clearTimeout(adReanudar); adReanudar = setTimeout(() => (adPausa = false), 6000); };
  ['pointerdown', 'touchstart', 'mouseenter', 'focusin'].forEach((ev) => $('#ads').addEventListener(ev, pausarAds, { passive: true }));
  $('#adsDots').addEventListener('click', (e) => { const b = e.target.closest('[data-dot]'); if (b) { pausarAds(); irAnuncio(Number(b.dataset.dot)); } });
  $('#adsTrack').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ad]');
    if (!b) return;
    const a = ads[Number(b.dataset.ad)];
    if (a.url) window.open(a.url, '_blank', 'noopener');
    else if (a.buscar) { $('#q').value = a.buscar; onSearch(); scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (a.ir) { setCat(a.ir); scrollTo({ top: 0, behavior: 'smooth' }); }
  });

  // ---------- Escaparate giratorio + banner de ofertas ----------
  async function loadFeatured() {
    try {
      const { items, promo, ofertas } = await api('/api/featured');
      items.forEach((p) => state.known.set(p.codigo, p));
      // La oferta activa se muestra como el primer anuncio del Inicio.
      if (promo.activa) {
        state.promoAd = { emoji: '🔥', kicker: promo.porcentaje ? `OFERTA ACTIVA · -${promo.porcentaje}%` : 'OFERTA ACTIVA', titulo: promo.titulo || '¡Ofertas!', texto: promo.mensaje || 'Aprovecha antes de que se agoten.', boton: 'Ver ofertas', ir: 'ofertas', tono: 'fucsia' };
      } else if (ofertas > 0) {
        state.promoAd = { emoji: '🔥', kicker: 'OFERTAS', titulo: `¡${ofertas} producto${ofertas === 1 ? '' : 's'} con descuento!`, texto: 'Aprovecha antes de que se agoten.', boton: 'Ver ofertas', ir: 'ofertas', tono: 'fucsia' };
      } else state.promoAd = null;
      renderAds();
      // Carrusel
      const sc = $('#showcase');
      if (!items.length) { sc.hidden = true; return; }
      let list = items;
      while (list.length < 8) list = list.concat(items);
      const slide = (p, dup) => `<div class="slide" data-codigo="${esc(p.codigo)}"${dup ? ' aria-hidden="true"' : ''}>
          <div class="thumb">${thumb(p)}${tags(p)}</div>
          <div class="info"><div class="name">${esc(p.nombre)}</div><div class="prices">${prices(p)}</div>
          <button class="btn btn-sm add" data-act="add"${dup ? ' tabindex="-1"' : ''}>Agregar 🛒</button></div></div>`;
      $('#marqueeTrack').innerHTML = list.map((p) => slide(p, false)).join('') + list.map((p) => slide(p, true)).join('');
      $('#marqueeTrack').style.setProperty('--dur', `${list.length * 3.5}s`);
      sc.hidden = false;
    } catch { renderAds(); /* el escaparate es opcional */ }
  }
  const mq = $('#marquee');
  let resumeT;
  mq.addEventListener('touchstart', () => { clearTimeout(resumeT); mq.classList.add('paused'); }, { passive: true });
  mq.addEventListener('touchend', () => { resumeT = setTimeout(() => mq.classList.remove('paused'), 2500); });

  // Acciones en tarjetas (delegación)
  async function onCardClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const codigo = btn.closest('[data-codigo]').dataset.codigo;
    const p = state.known.get(codigo);
    if (btn.dataset.act === 'add') addToCart(p, btn.closest('[data-codigo]'));
    if (btn.dataset.act === 'edit') openProduct(codigo);
    if (btn.dataset.act === 'toggle') toggleAvailable(p);
    if (btn.dataset.act === 'del') deleteProduct(codigo);
  }
  $('#grid').addEventListener('click', onCardClick);
  $('#recGrid').addEventListener('click', onCardClick);
  $('#alsoTrack').addEventListener('click', onCardClick);
  $('#marqueeTrack').addEventListener('click', onCardClick);

  // ---------- Carrito ----------
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(K_CART)) || []; } catch { cart = []; }
  const saveCart = () => { localStorage.setItem(K_CART, JSON.stringify(cart)); updateBadge(); };
  const snap = (p) => ({ codigo: p.codigo, nombre: p.nombre, categoria: p.categoria, precio: p.precio, precio_final: p.precio_final, imagen: p.imagen, disponible: p.disponible });

  function updateBadge(bump) {
    const n = cart.reduce((a, i) => a + i.qty, 0);
    const b = $('#cartCount');
    b.textContent = n > 99 ? '99+' : n;
    b.hidden = n === 0;
    if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  }

  function flyToCart(fromEl, img) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !fromEl) return;
    const a = (fromEl.querySelector('.thumb') || fromEl).getBoundingClientRect();
    const b = $('#btnCart').getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly';
    if (img) dot.style.backgroundImage = `url("${img}")`;
    dot.style.left = `${a.left + a.width / 2 - 22}px`;
    dot.style.top = `${a.top + a.height / 2 - 22}px`;
    document.body.append(dot);
    requestAnimationFrame(() => {
      dot.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.35)`;
      dot.style.opacity = '.6';
    });
    setTimeout(() => dot.remove(), 700);
  }

  function addToCart(p, el) {
    if (!p || !p.disponible) return;
    const it = cart.find((i) => i.codigo === p.codigo);
    if (it) { it.qty = Math.min(99, it.qty + 1); Object.assign(it, snap(p), { qty: it.qty }); }
    else cart.push({ ...snap(p), qty: 1 });
    saveCart();
    flyToCart(el, p.imagen);
    setTimeout(() => updateBadge(true), 550);
    toast(`✓ Agregado: ${p.nombre}`, false, { label: 'Ver carrito', fn: openCart });
    registrarInteres(p.codigo);
  }

  // Cuenta (anónimo) que alguien agregó este producto, para "Los clientes también vieron".
  // Una vez por producto al día en cada dispositivo; no cuenta lo que hace la administradora.
  function registrarInteres(codigo) {
    if (state.admin) return;
    const K = 'chispita_interes', hoy = new Date().toISOString().slice(0, 10);
    let reg;
    try { reg = JSON.parse(localStorage.getItem(K)) || {}; } catch { reg = {}; }
    if (reg.dia !== hoy) reg = { dia: hoy, c: [] };
    if (reg.c.includes(codigo)) return;
    reg.c.push(codigo);
    localStorage.setItem(K, JSON.stringify(reg));
    fetch('/api/interes', { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ codigo }), keepalive: true }).catch(() => {});
  }

  async function refreshCart() {
    if (!cart.length) return;
    try {
      const { items } = await api('/api/products?codes=' + encodeURIComponent(cart.map((i) => i.codigo).join(',')));
      const map = new Map(items.map((p) => [p.codigo, p]));
      cart.forEach((i) => { const p = map.get(i.codigo); if (p) Object.assign(i, snap(p)); else i.disponible = false, i.eliminado = true; });
      saveCart();
    } catch { /* se usan los precios guardados */ }
  }

  function totals() {
    const ok = cart.filter((i) => i.disponible);
    const sub = ok.reduce((a, i) => a + i.precio * i.qty, 0);
    const total = ok.reduce((a, i) => a + i.precio_final * i.qty, 0);
    return { ok, sub, total, desc: sub - total };
  }

  function renderCart(flashCode) {
    const box = $('#cartItems');
    box.innerHTML = cart.map((i) => `<div class="line${i.codigo === flashCode ? ' flash' : ''}" data-codigo="${esc(i.codigo)}">
        <div class="thumb">${thumb(i)}</div>
        <div>
          <div class="line-name">${esc(i.nombre)}</div>
          <div class="line-meta">${esc(i.codigo)} · ${money(i.precio_final)} c/u</div>
          ${i.disponible ? '' : `<div class="line-warn">${i.eliminado ? 'Ya no está en el catálogo' : 'Agotado'} — no se incluirá</div>`}
          <div class="qty"><button type="button" data-q="-1" aria-label="Quitar uno">−</button><span>${i.qty}</span><button type="button" data-q="1" aria-label="Agregar uno">+</button></div>
        </div>
        <div class="line-total">${i.precio_final < i.precio ? `<span class="old">${money(i.precio * i.qty)}</span>` : ''}${money(i.precio_final * i.qty)}
          <br><button type="button" class="remove" data-rm>Quitar</button></div>
      </div>`).join('');
    $('#cartEmpty').hidden = cart.length > 0;
    $('#orderForm').hidden = cart.length === 0;
    const t = totals();
    $('#tSub').textContent = money(t.sub);
    $('#tDesc').textContent = '-' + money(t.desc);
    $('.tdesc').hidden = t.desc <= 0;
    $('#tTotal').textContent = money(t.total) + ' MXN';
    updateDeliveryLock();
  }

  $('#cartItems').addEventListener('click', (e) => {
    const line = e.target.closest('.line');
    if (!line) return;
    const it = cart.find((i) => i.codigo === line.dataset.codigo);
    const q = e.target.closest('[data-q]');
    if (q) { it.qty += Number(q.dataset.q); if (it.qty < 1) cart = cart.filter((i) => i !== it); else it.qty = Math.min(99, it.qty); }
    if (e.target.closest('[data-rm]')) cart = cart.filter((i) => i !== it);
    saveCart(); renderCart();
  });

  async function openCart() {
    closeAll();
    renderCart();
    fillClient();
    $('#cart').showModal();
    await refreshCart();
    renderCart();
  }
  $('#btnCart').onclick = openCart;

  const form = $('#orderForm');
  const MIN_DOM = Number(T.minimoDomicilio) || 0;
  const domLocked = () => totals().total < MIN_DOM;
  const setDelivery = () => {
    const dom = form.entrega.value === 'domicilio';
    $('#dirField').hidden = !dom;
    form.direccion.required = dom;
  };
  // Entrega a domicilio bloqueada hasta alcanzar el mínimo.
  function updateDeliveryLock() {
    const locked = domLocked();
    const radio = form.querySelector('input[value=domicilio]');
    $('#domMin').textContent = money(MIN_DOM).replace('.00', '');
    $('#domLock').hidden = !locked;
    $('#domOption').classList.toggle('locked', locked);
    radio.setAttribute('aria-disabled', String(locked));
    if (locked && radio.checked) { form.entrega.value = 'tienda'; setDelivery(); }
    if (!locked) $('#domHint').hidden = true;
    else if (!$('#domHint').hidden) showDomHint(false);
  }
  function showDomHint(shake = true) {
    const falta = MIN_DOM - totals().total;
    const h = $('#domHint');
    h.textContent = `🛵 La entrega a domicilio está disponible en pedidos desde ${money(MIN_DOM)}. Te faltan ${money(falta)} para activarla. Mientras tanto puedes recoger en tienda.`;
    h.hidden = false;
    if (shake) { const o = $('#domOption'); o.classList.remove('shake'); void o.offsetWidth; o.classList.add('shake'); }
  }
  $('#domOption').addEventListener('click', (e) => { if (domLocked()) { e.preventDefault(); showDomHint(); } });
  form.addEventListener('change', (e) => {
    if (e.target.name !== 'entrega') return;
    if (e.target.value === 'domicilio' && domLocked()) { form.entrega.value = 'tienda'; showDomHint(); }
    setDelivery();
  });

  function fillClient() {
    try {
      const c = JSON.parse(localStorage.getItem(K_CLIENT)) || {};
      ['nombre', 'telefono', 'direccion'].forEach((k) => { if (c[k] && !form[k].value) form[k].value = c[k]; });
      if (c.entrega && !(c.entrega === 'domicilio' && domLocked())) form.entrega.value = c.entrega;
      form.acepto.checked = c.legal === LEGAL_VER;
    } catch { /* nada */ }
    setDelivery();
    updateDeliveryLock();
  }
  $('#forgetData').onclick = () => {
    localStorage.removeItem(K_CLIENT);
    ['nombre', 'telefono', 'direccion', 'nota'].forEach((k) => (form[k].value = ''));
    form.acepto.checked = false;
    toast('Listo, olvidamos tus datos de entrega.');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#orderError');
    const d = Object.fromEntries(new FormData(form));
    Object.keys(d).forEach((k) => (d[k] = String(d[k]).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()));
    const t = totals();
    err.textContent = '';
    if (!t.ok.length) return (err.textContent = 'No hay productos disponibles en tu carrito.');
    if (d.nombre.length < 2) { form.nombre.focus(); return (err.textContent = 'Escribe tu nombre.'); }
    if (d.telefono.replace(/\D/g, '').length < 10) { form.telefono.focus(); return (err.textContent = 'Escribe un teléfono de 10 dígitos.'); }
    if (d.entrega === 'domicilio' && t.total < MIN_DOM) { showDomHint(); return (err.textContent = `La entrega a domicilio es desde ${money(MIN_DOM)}.`); }
    if (d.entrega === 'domicilio' && d.direccion.length < 8) { form.direccion.focus(); return (err.textContent = 'Escribe tu dirección completa para la entrega.'); }
    if (!form.acepto.checked) { form.acepto.focus(); return (err.textContent = 'Para enviar tu pedido, marca la casilla de aceptación.'); }

    localStorage.setItem(K_CLIENT, JSON.stringify({ nombre: d.nombre, telefono: d.telefono, direccion: d.direccion, entrega: d.entrega, legal: LEGAL_VER }));
    const lines = t.ok.map((i) => {
      const extra = i.precio_final < i.precio ? ` (antes ${money(i.precio)})` : '';
      return `• ${i.qty} x ${i.nombre} [${i.codigo}]\n   ${money(i.precio_final)} c/u${extra} = *${money(i.precio_final * i.qty)}*`;
    });
    const msg = [
      '¡Hola, La Chispita! ✨ Quiero hacer este pedido:', '',
      ...lines, '',
      `Subtotal: ${money(t.sub)}`,
      ...(t.desc > 0 ? [`Descuentos: -${money(t.desc)}`] : []),
      `*Total: ${money(t.total)} MXN*`, '',
      `Entrega: ${d.entrega === 'domicilio' ? '🛵 A domicilio' : '🏪 Recoger en tienda'}`,
      `Nombre: ${d.nombre}`,
      `Teléfono: ${d.telefono}`,
      ...(d.entrega === 'domicilio' ? [`Dirección: ${d.direccion}`] : []),
      ...(d.nota ? [`Nota: ${d.nota}`] : []),
    ].join('\n');
    window.open(`https://wa.me/${T.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    toast('Pedido listo en WhatsApp. ¿Ya lo enviaste?', false, { label: 'Vaciar carrito', fn: () => { cart = []; saveCart(); renderCart(); } });
  });

  // ---------- Diálogos ----------
  function closeAll() { $$('dialog[open]').forEach((d) => d.close()); }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
    if (e.target.tagName === 'DIALOG') e.target.close(); // clic en el fondo
    const l = e.target.closest('[data-legal]');
    if (l) {
      e.preventDefault();   // la casilla de aceptación no se marca al abrir un enlace
      $('#legalBody').replaceChildren($('#legal-' + l.dataset.legal).content.cloneNode(true));
      const m = $('#legalModal');
      if (!m.open) m.showModal();
      $('#legalBody').scrollTop = 0; m.scrollTop = 0;
    }
    if (e.target.closest('#btnBorrarLocal')) {
      if (!confirm('¿Borrar tu carrito y tus datos de entrega guardados en este dispositivo?')) return;
      [K_CART, K_CLIENT, 'chispita_interes'].forEach((k) => localStorage.removeItem(k));
      cart = []; saveCart(); renderCart();
      ['nombre', 'telefono', 'direccion', 'nota'].forEach((k) => (form[k].value = ''));
      form.acepto.checked = false;
      toast('Listo, borramos tus datos de este dispositivo.');
    }
  });
  $('#btnMenu').onclick = () => { closeAll(); $('#menu').showModal(); };

  function confirmar(title, text) {
    const m = $('#confirmModal');
    $('#confirmTitle').textContent = title;
    $('#confirmText').textContent = text;
    $('#confirmCheck').checked = false;
    $('#confirmOk').disabled = true;
    m.returnValue = '';
    m.showModal();
    return new Promise((res) => m.addEventListener('close', () => res(m.returnValue === 'ok'), { once: true }));
  }
  $('#confirmCheck').onchange = (e) => ($('#confirmOk').disabled = !e.target.checked);

  // ---------- Datos del negocio ----------
  $$('[data-t]').forEach((el) => (el.textContent = T[el.dataset.t]));
  $('#mapLink').href = T.mapa;
  $('#waLink').href = `https://wa.me/${T.whatsapp}`;
  $('#hours').innerHTML = T.horarios.map(([d, h]) => `<div><span>${esc(d)}</span><b>${esc(h)}</b></div>`).join('');

  // ---------- Instalar app (PWA) ----------
  let deferred;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) $('#installCard').hidden = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferred = e;
    $('#btnInstall').hidden = false; $('#btnInstallTop').hidden = false;
  });
  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    $('#btnInstall').hidden = true; $('#btnInstallTop').hidden = true;
  };
  $('#btnInstall').onclick = install;
  $('#btnInstallTop').onclick = install;
  window.addEventListener('appinstalled', () => { $('#btnInstall').hidden = true; $('#btnInstallTop').hidden = true; toast('¡App instalada! 🎉'); });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) $('#installCard details').open = true;
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));

  // ---------- Escáner de códigos con la cámara (celular / tablet) ----------
  // Usa el lector del propio navegador si existe (Android/Chrome); si no (iPhone), carga ZXing desde /vendor.
  const FORMATOS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code'];
  let zxingCarga = null, audio = null, scanStop = null;
  const cargarZXing = () => zxingCarga || (zxingCarga = new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = '/vendor/zxing.min.js';
    s.onload = () => ok(window.ZXing);
    s.onerror = () => { zxingCarga = null; mal(new Error('No se pudo cargar el lector de códigos')); };
    document.head.append(s);
  }));

  async function crearLector() {
    if ('BarcodeDetector' in window) {
      try {
        const sop = await window.BarcodeDetector.getSupportedFormats();
        const fmts = FORMATOS.filter((f) => sop.includes(f));
        if (fmts.length) {
          const det = new window.BarcodeDetector({ formats: fmts });
          return async (video) => (await det.detect(video))[0]?.rawValue || null;
        }
      } catch { /* se usa ZXing */ }
    }
    const Z = await cargarZXing();
    const F = Z.BarcodeFormat;
    const hints = new Map();
    hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.CODE_39, F.CODE_93, F.ITF, F.CODABAR, F.QR_CODE]);
    hints.set(Z.DecodeHintType.TRY_HARDER, true);
    const reader = new Z.MultiFormatReader();
    reader.setHints(hints);
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { willReadFrequently: true });
    return async (video) => {
      const w = video.videoWidth, h = video.videoHeight;
      if (!w) return null;
      // Solo la zona del recuadro (90% de ancho, franja central), a máx. 900 px: más rápido y preciso.
      const cw = Math.round(w * 0.9), ch = Math.round(h * 0.5), k = Math.min(1, 900 / cw);
      c.width = Math.round(cw * k); c.height = Math.round(ch * k);
      ctx.drawImage(video, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, c.width, c.height);
      try {
        const src = new Z.HTMLCanvasElementLuminanceSource(c);
        return reader.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(src))).getText();
      } catch { return null; } finally { reader.reset(); }
    };
  }

  function pitido() {
    try {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 1250; g.gain.value = 0.07;
      o.connect(g).connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.12);
    } catch { /* sin sonido */ }
  }

  /** Abre la cámara y resuelve con el texto del código leído (o null si se cancela). */
  function escanear() {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); } catch { /* opcional */ }
    return new Promise((resolve) => {
      const modal = $('#scanModal'), video = $('#scanVideo'), msg = $('#scanMsg');
      let stream = null, activo = true, t = null;
      const fin = (valor) => {
        if (!activo) return;
        activo = false; clearTimeout(t);
        stream?.getTracks().forEach((tr) => tr.stop());
        video.srcObject = null;
        if (modal.open) modal.close();
        resolve(valor);
      };
      scanStop = () => fin(null);
      msg.className = 'small center';
      msg.textContent = 'Abriendo la cámara…';
      modal.showModal();
      if (!navigator.mediaDevices?.getUserMedia) {
        msg.className = 'small center form-error';
        msg.textContent = 'Este navegador no permite usar la cámara. Abre la tienda en Safari o Chrome.';
        return;
      }
      (async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
          if (!activo) { stream.getTracks().forEach((tr) => tr.stop()); return; }
          video.srcObject = stream;
          await video.play().catch(() => {});
          const leer = await crearLector();
          msg.textContent = 'Apunta al código de barras (de lado, dentro del recuadro).';
          const ciclo = async () => {
            if (!activo) return;
            let v = null;
            try { v = await leer(video); } catch { /* siguiente cuadro */ }
            if (v && activo) { pitido(); navigator.vibrate?.(80); fin(String(v).trim()); return; }
            t = setTimeout(ciclo, 110);
          };
          ciclo();
        } catch (e) {
          if (!activo) return;
          msg.className = 'small center form-error';
          msg.textContent = e?.name === 'NotAllowedError'
            ? 'No se dio permiso para usar la cámara. En iPhone: Ajustes › Safari › Cámara › Permitir (o toca “aA” en la barra de direcciones). Luego vuelve a intentar.'
            : (e?.message?.includes('lector') ? e.message : 'No se pudo abrir la cámara.');
        }
      })();
    });
  }
  $('#scanCancel').onclick = () => scanStop?.();
  $('#scanModal').addEventListener('close', () => scanStop?.()); // tecla Esc / gesto atrás

  const CODIGO_OK = /^[A-Z0-9][A-Z0-9._-]{0,39}$/;
  async function escanearCodigo() {
    const v = await escanear();
    if (!v) return null;
    const code = v.toUpperCase().replace(/\s+/g, '');
    if (!CODIGO_OK.test(code)) { toast('Ese código tiene caracteres no válidos. Escríbelo a mano.', true); return null; }
    return code;
  }
  $('#btnScanSearch').onclick = async () => {
    const code = await escanearCodigo();
    if (!code) return;
    $('#q').value = code;
    onSearch();
  };

  // ================== MODO ADMINISTRADOR ==================
  function showAdminUI(on) {
    $('#adminBar').hidden = !on;
    $('#btnChangePin').hidden = !on;
    $('#btnLogout2').hidden = !on;
    $('#btnAdmin').hidden = on;
    $('#btnScanSearch').hidden = !on;
  }
  function setAdmin(on) {
    state.admin = on;
    if (on) sessionStorage.setItem(K_ADMIN, '1'); else sessionStorage.removeItem(K_ADMIN);
    showAdminUI(on);
    loadPage(true); loadFeatured();
  }

  $('#btnAdmin').onclick = () => { closeAll(); $('#pinInput').value = ''; $('#pinError').textContent = ''; $('#pinModal').showModal(); };
  $('#pinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/api/admin/login', { method: 'POST', body: { pin: $('#pinInput').value } });
      $('#pinInput').value = '';
      $('#pinModal').close();
      setAdmin(true);
      toast('🔓 Modo administrador activado');
    } catch (err) { $('#pinError').textContent = err.message; $('#pinInput').select(); }
  });
  const logout = async () => {
    closeAll();
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setAdmin(false);
    toast('Saliste del modo administrador');
  };
  $('#btnLogout').onclick = logout;
  $('#btnLogout2').onclick = logout;

  $('#btnChangePin').onclick = () => { closeAll(); const f = $('#changePinForm'); f.reset(); $('.form-error', f).textContent = ''; $('#changePinModal').showModal(); };
  $('#changePinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      await api('/api/admin/pin', { method: 'POST', body: { actual: f.actual.value, nuevo: f.nuevo.value } });
      f.reset();
      $('#changePinModal').close();
      toast('PIN actualizado ✅ (se cerraron las otras sesiones)');
    } catch (err) { $('.form-error', f).textContent = err.message; }
  });

  async function toggleAvailable(p) {
    const nuevo = !p.disponible;
    const ok = await confirmar(nuevo ? 'Marcar como disponible' : 'Marcar como agotado',
      `“${p.nombre}” (${p.codigo}) se mostrará como ${nuevo ? 'DISPONIBLE' : 'AGOTADO'} para los clientes.`);
    if (!ok) return;
    try {
      await api('/api/products/' + encodeURIComponent(p.codigo), { method: 'PATCH', body: { disponible: nuevo } });
      toast(nuevo ? 'Marcado como disponible' : 'Marcado como agotado');
      refreshAll();
    } catch (err) { toast(err.message, true); }
  }

  async function deleteProduct(codigo) {
    const p = state.known.get(codigo) || { nombre: codigo, codigo };
    const ok = await confirmar('Eliminar producto', `Se eliminará “${p.nombre}” (${codigo}) y su foto. Esta acción no se puede deshacer.`);
    if (!ok) return false;
    try {
      await api('/api/products/' + encodeURIComponent(codigo), { method: 'DELETE' });
      toast('Producto eliminado');
      refreshAll();
      return true;
    } catch (err) { toast(err.message, true); return false; }
  }

  function refreshAll() { loadPage(true); loadFeatured(); }

  // ----- Categoría sugerida por el nombre (palabras clave; tú confirmas o la cambias) -----
  const PALABRAS = {
    papeleria: ['cuaderno', 'libreta', 'block', 'lapiz', 'lapices', 'lapicero', 'portaminas', 'puntillas', 'pluma', 'boligrafo', 'plumon', 'marcador', 'marcatexto', 'resaltador', 'colores', 'crayola', 'crayon', 'borrador', 'goma de borrar', 'sacapuntas', 'regla', 'escuadra', 'transportador', 'compas', 'juego de geometria', 'tijera', 'pegamento', 'resistol', 'silicon', 'cinta', 'diurex', 'masking', 'hoja', 'papel', 'cartulina', 'foami', 'fomi', 'carpeta', 'folder', 'sobre', 'clip', 'grapa', 'engrapadora', 'perforadora', 'corrector', 'calculadora', 'lapicera', 'estuche', 'post it', 'notas adhesivas', 'etiqueta', 'plastilina', 'acuarela', 'pincel', 'pintura', 'tempera', 'gis', 'pizarron', 'mapa', 'monografia', 'biografia', 'cartucho', 'tinta', 'mochila', 'forro', 'enmicado', 'mica', 'papel china', 'papel crepe', 'celofan', 'brillantina', 'diamantina', 'lentejuela', 'abatelenguas', 'palitos de madera'],
    bisuteria: ['arete', 'collar', 'pulsera', 'anillo', 'cadena', 'dije', 'tobillera', 'gargantilla', 'choker', 'piercing', 'argolla', 'brazalete', 'bisuteria', 'perla', 'broche', 'pasador', 'pinza para cabello', 'pinza de cabello', 'pinza', 'liga para cabello', 'liga', 'scrunchie', 'diadema', 'tiara', 'mono para cabello', 'reloj', 'joyero', 'set de aretes', 'juego de aretes'],
    jugueteria: ['juguete', 'pelota', 'balon', 'muneca', 'muneco', 'carrito', 'carro de juguete', 'peluche', 'rompecabezas', 'lego', 'bloques', 'yoyo', 'trompo', 'canica', 'loteria', 'domino', 'baraja', 'juego de mesa', 'juegos de mesa', 'pop it', 'squishy', 'slime', 'burbujas', 'pistola de agua', 'dinosaurio', 'robot', 'figura de accion', 'figura', 'avion', 'tren', 'pista', 'patineta', 'game', 'matatena', 'papalote', 'didactico', 'sonaja', 'cubo rubik', 'cubo magico', 'spinner', 'fidget', 'pistola', 'espada', 'cocinita', 'tetera de juguete'],
    novedades: ['taza', 'termo', 'vaso', 'botella', 'llavero', 'regalo', 'papel de regalo', 'papel regalo', 'bolsa de regalo', 'bolsa', 'envoltura', 'mono de regalo', 'globo', 'vela', 'adorno', 'decoracion', 'cojin', 'portarretrato', 'alcancia', 'lampara', 'espejo', 'cartera', 'monedero', 'cosmetiquera', 'maquillaje', 'labial', 'brillo labial', 'perfume', 'cepillo', 'peine', 'lentes', 'sombrilla', 'paraguas', 'abanico', 'gorra', 'calcetin', 'lonchera', 'tupper', 'unas postizas', 'esmalte', 'tarjeta',, 'pinata', 'confeti', 'serpentina'],
  };
  const sinAcentos = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const REGLAS = Object.entries(PALABRAS).flatMap(([cat, ws]) => ws.map((w) => ({ cat, w, re: new RegExp('(^|[^a-z0-9])' + w.replace(/ /g, '\\s+')) })));
  // Gana la palabra que aparece primero en el nombre ("Pulsera de juguete" → bisutería); si empatan, la más larga.
  function categoriaPorNombre(nombre) {
    const t = sinAcentos(nombre);
    let mejor = null;
    for (const r of REGLAS) {
      const m = r.re.exec(t);
      if (!m) continue;
      const pos = m.index + m[1].length;
      if (!mejor || pos < mejor.pos || (pos === mejor.pos && r.w.length > mejor.w.length)) mejor = { pos, w: r.w, cat: r.cat };
    }
    return mejor?.cat || null;
  }

  // ----- Formulario de producto (busca por código) -----
  const pf = $('#productForm');
  const photo = { key: null, blob: null, url: null };
  let loadedCode = null;
  let catTocada = false;      // ¿la persona eligió la categoría a mano?
  let sugerido = null;        // último código sugerido

  function resetProductFields() {
    ['nombre', 'precio', 'palabras'].forEach((k) => (pf[k].value = ''));
    pf.categoria.value = 'papeleria';
    pf.descuento_tipo.value = 'ninguno';
    pf.descuento_valor.value = 0;
    pf.disponible.checked = true;
    pf.destacado.checked = false;
    setPhoto(null);
    loadedCode = null;
    catTocada = false;
    $('#catHint').textContent = '';
    $('#productDelete').hidden = true;
    updatePreview();
  }

  function setPhoto(key, blob) {
    if (photo.url) URL.revokeObjectURL(photo.url);
    photo.key = key; photo.blob = blob || null;
    photo.url = blob ? URL.createObjectURL(blob) : null;
    const img = $('#photoPreview');
    const src = photo.url || (key ? '/img/' + key : '');
    img.hidden = !src;
    if (src) img.src = src;
    $('#photoRemove').hidden = !src;
  }

  function fillProduct(p) {
    pf.codigo.value = p.codigo;
    pf.nombre.value = p.nombre;
    pf.palabras.value = p.palabras || '';
    pf.categoria.value = p.categoria;
    pf.precio.value = p.precio;
    pf.descuento_tipo.value = p.descuento_tipo;
    pf.descuento_valor.value = p.descuento_valor;
    pf.disponible.checked = p.disponible;
    pf.destacado.checked = p.destacado;
    setPhoto(p.imagen_key);
    loadedCode = p.codigo;
    $('#productDelete').hidden = false;
    $('#codeSuggest').hidden = true;
    $('#catHint').textContent = '';
    updatePreview();
  }

  let lookupId = 0;
  async function lookupCode() {
    const code = pf.codigo.value.trim().toUpperCase();
    const st = $('#codeStatus');
    const id = ++lookupId;
    if (!code) { st.textContent = ''; st.className = 'code-status'; if (loadedCode) resetProductFields(); sugerirCodigo(); return; }
    st.textContent = 'Buscando código…'; st.className = 'code-status';
    try {
      const { producto } = await api('/api/products/' + encodeURIComponent(code));
      if (id !== lookupId) return;
      fillProduct(producto);
      st.textContent = '✏️ Este código ya existe: se cargaron sus datos para editarlo.';
      st.className = 'code-status exists';
    } catch (err) {
      if (id !== lookupId) return;
      if (err.status === 404) {
        if (loadedCode) resetProductFields();
        st.textContent = '✨ Código nuevo: completa los datos para registrarlo.';
        st.className = 'code-status new';
        if (code !== sugerido) $('#codeSuggest').hidden = true;
      } else { st.textContent = 'No se pudo consultar el código.'; st.className = 'code-status'; }
    }
  }
  const lookupDebounced = debounce(lookupCode, 400);
  pf.codigo.addEventListener('input', lookupDebounced);
  // Los lectores de código de barras suelen enviar "Enter" al final.
  pf.codigo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lookupCode(); pf.nombre.focus(); } });

  // Escanear con la cámara: pone el código, lo busca (si existe se carga) y pasa al nombre.
  $('#btnScanCode').onclick = async () => {
    const code = await escanearCodigo();
    if (!code) return;
    pf.codigo.value = code;
    $('#productError').textContent = '';
    await lookupCode();
    pf.nombre.focus();
  };

  // Código sugerido para productos que no traen código (no se usa hasta que tocas «Usar este»).
  let sugId = 0;
  async function sugerirCodigo() {
    const box = $('#codeSuggest');
    const actual = pf.codigo.value.trim().toUpperCase();
    const usandoSugerido = actual && actual === sugerido;
    if (loadedCode || (actual && !usandoSugerido)) { box.hidden = true; return; }
    const id = ++sugId;
    try {
      const { codigo } = await api('/api/admin/next-code?cat=' + encodeURIComponent(pf.categoria.value));
      if (id !== sugId || loadedCode) return;
      sugerido = codigo;
      if (usandoSugerido) { pf.codigo.value = codigo; box.hidden = true; return; } // cambió la categoría: nuevo prefijo
      $('#codeSuggestVal').textContent = codigo;
      box.hidden = !!pf.codigo.value.trim();
    } catch { box.hidden = true; }
  }
  $('#btnUseCode').onclick = () => {
    pf.codigo.value = sugerido;
    $('#productError').textContent = '';
    $('#codeSuggest').hidden = true;
    $('#codeStatus').textContent = '✨ Código sugerido aceptado.';
    $('#codeStatus').className = 'code-status new';
    pf.nombre.focus();
  };
  pf.codigo.addEventListener('input', () => { if (!pf.codigo.value.trim()) sugerirCodigo(); else if (pf.codigo.value.trim().toUpperCase() !== sugerido) $('#codeSuggest').hidden = true; });

  // Categoría: la eliges tú, o se sugiere sola según el nombre mientras no la toques.
  pf.categoria.addEventListener('change', () => { catTocada = true; $('#catHint').textContent = ''; sugerirCodigo(); });
  pf.nombre.addEventListener('input', debounce(() => {
    if (catTocada || loadedCode) return;
    const cat = categoriaPorNombre(pf.nombre.value);
    if (!cat) return;
    $('#catHint').textContent = '✨ sugerida por el nombre';
    if (cat !== pf.categoria.value) { pf.categoria.value = cat; sugerirCodigo(); }
  }, 300));

  function updatePreview() {
    const precio = Number(pf.precio.value) || 0;
    const v = Number(pf.descuento_valor.value) || 0;
    let final = precio;
    if (pf.descuento_tipo.value === 'porcentaje') final = precio * (1 - Math.min(100, v) / 100);
    if (pf.descuento_tipo.value === 'monto') final = Math.max(0, precio - v);
    pf.descuento_valor.disabled = pf.descuento_tipo.value === 'ninguno';
    $('#pricePreview').textContent = precio && final < precio
      ? `Precio con descuento: ${money(final)} (−${Math.round((1 - final / precio) * 100)}%)` : '';
  }
  ['precio', 'descuento_tipo', 'descuento_valor'].forEach((k) => pf[k].addEventListener('input', updatePreview));

  function openProduct(code) {
    closeAll();
    pf.reset();
    resetProductFields();
    $('#productError').textContent = '';
    $('#codeStatus').textContent = 'Escribe un código para buscarlo o registrarlo.';
    $('#codeStatus').className = 'code-status';
    $('#productModal').showModal();
    fotosActivas().then((on) => { $('#productForm .photo').hidden = !on; $('#photoOff').hidden = on; });
    sugerido = null;
    $('#codeSuggest').hidden = true;
    if (code) { pf.codigo.value = code; lookupCode(); } else { pf.codigo.focus(); sugerirCodigo(); }
  }
  // Pregunta una vez al servidor si el espacio de fotos (R2) está configurado.
  async function fotosActivas() {
    if (state.fotos === undefined) {
      const r = await api('/api/admin/check').catch(() => null);
      if (r?.admin) state.fotos = r.fotos !== false; else return true;
    }
    return state.fotos;
  }
  $('#btnNewProduct').onclick = () => openProduct();
  $('#productDelete').onclick = async () => {
    const code = loadedCode;
    $('#productModal').close();
    if (!(await deleteProduct(code))) $('#productModal').showModal();
  };

  // Compresión de fotos en el navegador (máx. 1000 px, WebP o JPEG)
  async function compress(file) {
    const bmp = await createImageBitmap(file).catch(() => null);
    let w, h, draw;
    if (bmp) { w = bmp.width; h = bmp.height; draw = bmp; }
    else {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await img.decode();
      w = img.naturalWidth; h = img.naturalHeight; draw = img;
    }
    const s = Math.min(1, 1000 / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(draw, 0, 0, c.width, c.height);
    const toBlob = (type, q) => new Promise((r) => c.toBlob(r, type, q));
    let blob = await toBlob('image/webp', 0.8);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.82);
    return blob;
  }
  $('#photoInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setPhoto(photo.key, await compress(file)); }
    catch { toast('No se pudo leer la imagen', true); }
  });
  $('#photoRemove').onclick = () => setPhoto(null);

  pf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#productError');
    err.textContent = '';
    const save = $('#productSave');
    if (!pf.codigo.value.trim()) {
      err.textContent = sugerido ? 'Falta el código: escanéalo, escríbelo o toca «Usar este» para el sugerido.' : 'Falta el código: escanéalo o escríbelo.';
      sugerirCodigo();
      return;
    }
    save.disabled = true;
    try {
      let imagen = photo.key;
      if (photo.blob) {
        save.textContent = 'Subiendo foto…';
        imagen = (await api('/api/upload', { method: 'POST', raw: photo.blob, type: photo.blob.type })).key;
        setPhoto(imagen); // si algo falla después, no se vuelve a subir
      }
      save.textContent = 'Guardando…';
      const r = await api('/api/products', {
        method: 'POST',
        body: {
          codigo: pf.codigo.value, nombre: pf.nombre.value, palabras: pf.palabras.value, categoria: pf.categoria.value,
          precio: pf.precio.value, descuento_tipo: pf.descuento_tipo.value, descuento_valor: pf.descuento_valor.value,
          disponible: pf.disponible.checked, destacado: pf.destacado.checked, imagen,
          nuevo: !loadedCode, // si es nuevo y el código ya existe, el servidor no lo sobrescribe
        },
      });
      $('#productModal').close();
      toast(r.nuevo ? `✨ Producto ${r.producto.codigo} registrado` : `✅ Producto ${r.producto.codigo} actualizado`, false,
        { label: 'Otro', fn: () => openProduct() });
      refreshAll();
    } catch (ex) {
      err.textContent = ex.message;
      if (ex.status === 409 && pf.codigo.value.trim().toUpperCase() === sugerido) { pf.codigo.value = ''; $('#codeStatus').textContent = ''; sugerirCodigo(); }
    } finally { save.disabled = false; save.textContent = 'Guardar'; }
  });

  // ----- Oferta destacada -----
  // Descargar todos los productos en un archivo que abre en Excel / Numbers / Google Sheets
  $('#btnExport').onclick = async () => {
    const btn = $('#btnExport');
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = '⏳ Preparando…';
    try {
      const res = await fetch('/api/admin/export', { credentials: 'same-origin' });
      if (res.status === 401) { setAdmin(false); throw new Error('Tu sesión de administrador expiró. Vuelve a entrar.'); }
      if (!res.ok) throw new Error('No se pudo descargar. Intenta de nuevo.');
      const nombre = (res.headers.get('content-disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'productos-la-chispita.csv';
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = nombre; a.hidden = true;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast('✓ Archivo descargado: ' + nombre);
    } catch (err) { toast(err.message, true); }
    finally { btn.disabled = false; btn.textContent = '⬇️ Descargar productos'; }
  };

  $('#btnPromo').onclick = async () => {
    const f = $('#promoForm');
    $('.form-error', f).textContent = '';
    try {
      const { promo } = await api('/api/promo');
      f.activa.checked = promo.activa; f.titulo.value = promo.titulo; f.mensaje.value = promo.mensaje;
      f.porcentaje.value = promo.porcentaje; f.categoria.value = promo.categoria;
      $('#promoModal').showModal();
    } catch (err) { toast(err.message, true); }
  };
  $('#promoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      await api('/api/promo', { method: 'PUT', body: { activa: f.activa.checked, titulo: f.titulo.value, mensaje: f.mensaje.value, porcentaje: f.porcentaje.value, categoria: f.categoria.value } });
      $('#promoModal').close();
      toast('Oferta actualizada ⭐');
      refreshAll();
    } catch (err) { $('.form-error', f).textContent = err.message; }
  });

  // ---------- Inicio ----------
  updateBadge();
  (async () => {
    if (sessionStorage.getItem(K_ADMIN)) {
      const { admin } = await api('/api/admin/check').catch(() => ({ admin: false }));
      state.admin = !!admin;
      if (!admin) sessionStorage.removeItem(K_ADMIN);
    }
    showAdminUI(state.admin);
    loadPage(true);
    loadFeatured();
    refreshCart();
  })();
})();
