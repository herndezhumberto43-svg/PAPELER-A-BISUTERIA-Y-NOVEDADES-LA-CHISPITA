'use strict';
(() => {
  const T = window.TIENDA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const EMOJI = { papeleria: '✏️', bisuteria: '💎', novedades: '🎁' };
  const CAT = { todos: 'Todos los productos', papeleria: 'Papelería', bisuteria: 'Bisutería', novedades: 'Novedades', ofertas: '🔥 Ofertas', sinfoto: '📷 Productos sin foto' };
  // K_ADMIN solo es una marca ("1"); la sesión real vive en una cookie HttpOnly que el JS no puede leer.
  const K_CART = 'chispita_carrito', K_CLIENT = 'chispita_cliente', K_ADMIN = 'chispita_admin';

  const state = { q: '', cat: 'todos', page: 0, pages: 1, loading: false, req: 0, known: new Map(), admin: false };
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
        <button class="btn btn-ghost" data-act="photo" aria-label="Tomar foto">📷</button>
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

  // ---------- Escaparate giratorio + banner de ofertas ----------
  async function loadFeatured() {
    try {
      const { items, promo, ofertas } = await api('/api/featured');
      items.forEach((p) => state.known.set(p.codigo, p));
      // Banner
      const wrap = $('#promoWrap');
      if (promo.activa) {
        $('#promoKicker').textContent = promo.porcentaje ? `OFERTA ACTIVA · -${promo.porcentaje}%` : 'OFERTA ACTIVA';
        $('#promoTitle').textContent = promo.titulo;
        $('#promoMsg').textContent = promo.mensaje;
        wrap.hidden = false;
      } else if (ofertas > 0) {
        $('#promoKicker').textContent = 'OFERTAS';
        $('#promoTitle').textContent = `¡${ofertas} producto${ofertas === 1 ? '' : 's'} con descuento!`;
        $('#promoMsg').textContent = 'Aprovecha antes de que se agoten.';
        wrap.hidden = false;
      } else wrap.hidden = true;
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
    } catch { /* el escaparate es opcional */ }
  }
  $('#promoCta').onclick = () => { setCat('ofertas'); $('#catalogo').scrollIntoView({ behavior: 'smooth' }); };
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
    if (btn.dataset.act === 'photo') quickPhoto(codigo);
  }
  $('#grid').addEventListener('click', onCardClick);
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
    } catch { /* nada */ }
    setDelivery();
    updateDeliveryLock();
  }
  $('#forgetData').onclick = () => {
    localStorage.removeItem(K_CLIENT);
    ['nombre', 'telefono', 'direccion', 'nota'].forEach((k) => (form[k].value = ''));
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

    localStorage.setItem(K_CLIENT, JSON.stringify({ nombre: d.nombre, telefono: d.telefono, direccion: d.direccion, entrega: d.entrega }));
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
      $('#legalBody').replaceChildren($('#legal-' + l.dataset.legal).content.cloneNode(true));
      $('#legalModal').showModal();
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

  // ================== MODO ADMINISTRADOR ==================
  function showAdminUI(on) {
    $('#adminBar').hidden = !on;
    $('#btnChangePin').hidden = !on;
    $('#btnLogout2').hidden = !on;
    $('#btnAdmin').hidden = on;
    $('#chipNoPhoto').hidden = !on;
    if (!on && state.cat === 'sinfoto') { state.cat = 'todos'; $$('.chip').forEach((c) => c.classList.toggle('active', c.dataset.cat === 'todos')); }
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

  // ----- Formulario de producto (busca por código) -----
  const pf = $('#productForm');
  const photo = { key: null, blob: null, url: null };
  let loadedCode = null;

  function resetProductFields() {
    ['nombre', 'precio'].forEach((k) => (pf[k].value = ''));
    pf.categoria.value = 'papeleria';
    pf.descuento_tipo.value = 'ninguno';
    pf.descuento_valor.value = 0;
    pf.disponible.checked = true;
    pf.destacado.checked = false;
    setPhoto(null);
    loadedCode = null;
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
    pf.categoria.value = p.categoria;
    pf.precio.value = p.precio;
    pf.descuento_tipo.value = p.descuento_tipo;
    pf.descuento_valor.value = p.descuento_valor;
    pf.disponible.checked = p.disponible;
    pf.destacado.checked = p.destacado;
    setPhoto(p.imagen_key);
    loadedCode = p.codigo;
    $('#productDelete').hidden = false;
    updatePreview();
  }

  let lookupId = 0;
  async function lookupCode() {
    const code = pf.codigo.value.trim().toUpperCase();
    const st = $('#codeStatus');
    const id = ++lookupId;
    if (!code) { st.textContent = ''; st.className = 'code-status'; if (loadedCode) resetProductFields(); return; }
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
      } else { st.textContent = 'No se pudo consultar el código.'; st.className = 'code-status'; }
    }
  }
  const lookupDebounced = debounce(lookupCode, 400);
  pf.codigo.addEventListener('input', lookupDebounced);
  // Los lectores de código de barras suelen enviar "Enter" al final.
  pf.codigo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lookupCode(); pf.nombre.focus(); } });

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
    if (code) { pf.codigo.value = code; lookupCode(); } else pf.codigo.focus();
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

  async function nextCode(cat) {
    return (await api('/api/admin/next-code?cat=' + encodeURIComponent(cat))).codigo;
  }
  $('#btnGenCode').onclick = async () => {
    try {
      pf.codigo.value = await nextCode(pf.categoria.value);
      if (loadedCode) { const cat = pf.categoria.value; resetProductFields(); pf.categoria.value = cat; }
      $('#codeStatus').textContent = '✨ Código nuevo generado.'; $('#codeStatus').className = 'code-status new';
      pf.nombre.focus();
    } catch (ex) { toast(ex.message, true); }
  };
  // Si el código fue generado automáticamente, al cambiar de categoría se regenera con su prefijo.
  pf.categoria.addEventListener('change', () => {
    if (!loadedCode && /^(PAP|BIS|NOV)-\d+$/.test(pf.codigo.value) && $('#codeStatus').classList.contains('new')) $('#btnGenCode').click();
  });

  pf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const otro = e.submitter?.value === 'next';
    const err = $('#productError');
    err.textContent = '';
    const save = otro ? $('#productSaveNext') : $('#productSave');
    const label = save.textContent;
    $('#productSave').disabled = $('#productSaveNext').disabled = true;
    try {
      if (!pf.nombre.value.trim()) throw new Error('Escribe el nombre del producto.');
      if (!pf.codigo.value.trim()) pf.codigo.value = await nextCode(pf.categoria.value);
      let imagen = photo.key;
      if (photo.blob) {
        save.textContent = 'Subiendo foto…';
        imagen = (await api('/api/upload', { method: 'POST', raw: photo.blob, type: photo.blob.type })).key;
      }
      save.textContent = 'Guardando…';
      const r = await api('/api/products', {
        method: 'POST',
        body: {
          codigo: pf.codigo.value, nombre: pf.nombre.value, categoria: pf.categoria.value,
          precio: pf.precio.value, descuento_tipo: pf.descuento_tipo.value, descuento_valor: pf.descuento_valor.value,
          disponible: pf.disponible.checked, destacado: pf.destacado.checked, imagen,
        },
      });
      const msg = r.nuevo ? `✨ ${r.producto.codigo} registrado` : `✅ ${r.producto.codigo} actualizado`;
      if (otro) {
        // Deja listo el siguiente: misma categoría, código nuevo, cursor en el nombre.
        const cat = pf.categoria.value;
        pf.reset(); // también quita el borde rojo de "campo obligatorio"
        resetProductFields();
        pf.categoria.value = cat;
        pf.codigo.value = '';
        $('#codeStatus').textContent = msg + ' · Escribe el siguiente (el código se pone solo).';
        $('#codeStatus').className = 'code-status new';
        pf.nombre.focus();
        state.pendingRefresh = true;
      } else {
        $('#productModal').close();
        toast(msg, false, { label: 'Otro', fn: () => openProduct() });
        refreshAll();
      }
    } catch (ex) { err.textContent = ex.message; }
    finally { $('#productSave').disabled = $('#productSaveNext').disabled = false; save.textContent = label; }
  });
  $('#productModal').addEventListener('close', () => { if (state.pendingRefresh) { state.pendingRefresh = false; refreshAll(); } });

  // ----- Foto rápida desde la tarjeta (abre la cámara, comprime, sube y guarda) -----
  let photoTarget = null;
  async function quickPhoto(codigo) {
    if (!(await fotosActivas())) { toast('Primero activa el espacio de fotos (R2) en Cloudflare.', true); return; }
    photoTarget = codigo;
    $('#quickPhoto').click();
  }
  $('#quickPhoto').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    const codigo = photoTarget;
    if (!file || !codigo) return;
    const card = $(`#grid [data-codigo="${CSS.escape(codigo)}"]`);
    card?.classList.add('uploading');
    try {
      const blob = await compress(file);
      const { key } = await api('/api/upload', { method: 'POST', raw: blob, type: blob.type });
      const { producto } = await api('/api/products/' + encodeURIComponent(codigo), { method: 'PATCH', body: { imagen: key } });
      state.known.set(producto.codigo, producto);
      if (card) {
        if (state.cat === 'sinfoto') { card.remove(); }
        else card.outerHTML = cardHTML(producto);
      }
      toast(`📷 Foto guardada en ${producto.codigo}`);
    } catch (ex) { toast(ex.message || 'No se pudo subir la foto', true); card?.classList.remove('uploading'); }
  });

  // ----- Registro masivo -----
  const im = { filas: [], fileText: null };
  const sinAcentos = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const CATS = { papeleria: 'papeleria', pap: 'papeleria', p: 'papeleria', bisuteria: 'bisuteria', bis: 'bisuteria', b: 'bisuteria', novedades: 'novedades', novedad: 'novedades', nov: 'novedades', n: 'novedades' };
  const COLS = {
    codigo: ['codigo', 'clave', 'cod', 'sku', 'codigo de barras'], nombre: ['nombre', 'producto', 'descripcion', 'articulo'],
    categoria: ['categoria', 'cat', 'departamento'], precio: ['precio', 'precio venta', 'precio de venta', 'costo'],
    descuento: ['descuento', 'desc', 'oferta'], disponible: ['disponible', 'existencia', 'estado', 'hay'],
  };

  function numero(t) {
    let s = String(t ?? '').replace(/[$\s]|mxn|pesos?/gi, '');
    if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.'); else s = s.replace(/,/g, '');
    return s === '' ? NaN : Number(s);
  }
  function separar(linea, d) { // CSV con comillas
    const out = []; let cur = '', q = false;
    for (let i = 0; i < linea.length; i++) {
      const c = linea[i];
      if (q) { if (c === '"' && linea[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"' && cur === '') q = true;
      else if (c === d) { out.push(cur.trim()); cur = ''; } else cur += c;
    }
    out.push(cur.trim());
    return out;
  }
  // "Cuaderno profesional $35" -> nombre + precio. Acepta código al inicio (PAP-050 o código de barras).
  function lineaSimple(l) {
    const m = /^(.*?)[\s:=–-]*\$?\s*(\d{1,6}(?:[.,]\d{1,2})?)\s*(?:pesos|mxn)?\.?$/i.exec(l);
    if (!m || !m[1].trim()) return { nombre: l, precio: NaN };
    let nombre = m[1].trim(), codigo = '';
    const c = /^([A-Za-z]{2,4}-\d{1,6}|\d{8,14})\s+(.+)$/.exec(nombre);
    if (c) { codigo = c[1].toUpperCase(); nombre = c[2]; }
    return { codigo, nombre, precio: numero(m[2]) };
  }

  function interpretar(texto, catDef) {
    const lineas = String(texto || '').replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim()); // sin recortar: una celda vacía al inicio es válida
    if (!lineas.length) return [];
    const head = sinAcentos(lineas[0]);
    const pareceTabla = /\t/.test(lineas[0]) || /(^|[,;\t])\s*"?(nombre|precio|producto)"?\s*([,;\t]|$)/.test(head);
    let crudas;
    if (pareceTabla) {
      const d = lineas[0].includes('\t') ? '\t' : (lineas[0].split(';').length > lineas[0].split(',').length ? ';' : ',');
      const enc = separar(lineas[0], d).map(sinAcentos);
      const idx = {};
      for (const [k, alias] of Object.entries(COLS)) idx[k] = enc.findIndex((h) => alias.includes(h));
      const tieneEnc = idx.nombre >= 0 || idx.precio >= 0;
      if (!tieneEnc) ['codigo', 'nombre', 'categoria', 'precio', 'descuento', 'disponible'].forEach((k, i) => (idx[k] = i));
      crudas = lineas.slice(tieneEnc ? 1 : 0).map((l, i) => {
        const c = separar(l, d), v = (k) => (idx[k] >= 0 ? c[idx[k]] ?? '' : '');
        return { fila: i + (tieneEnc ? 2 : 1), codigo: v('codigo'), nombre: v('nombre'), categoria: v('categoria'), precio: numero(v('precio')), descuento: v('descuento'), disponible: v('disponible') };
      });
    } else {
      crudas = lineas.map((l, i) => ({ fila: i + 1, ...lineaSimple(l.trim()) }));
    }
    return crudas.map((r) => {
      const f = { fila: r.fila, codigo: String(r.codigo || '').trim().toUpperCase(), nombre: String(r.nombre || '').replace(/\s+/g, ' ').trim(), precio: r.precio };
      const cat = sinAcentos(r.categoria);
      f.categoria = cat ? CATS[cat] || CATS[cat.split(' ')[0]] || '' : catDef;
      const desc = String(r.descuento || '').trim();
      const n = numero(desc.replace('%', ''));
      if (!desc || !n) { f.descuento_tipo = 'ninguno'; f.descuento_valor = 0; }
      else { f.descuento_tipo = desc.includes('%') ? 'porcentaje' : 'monto'; f.descuento_valor = n; }
      f.disponible = !/^(no|0|false|agotado|x|sin)$/.test(sinAcentos(r.disponible));
      if (!f.nombre) f.error = 'Falta el nombre';
      else if (!(f.precio >= 0)) f.error = 'Falta el precio';
      else if (!f.categoria) f.error = `Categoría “${r.categoria}” no reconocida`;
      else if (f.codigo && !/^[A-Z0-9][A-Z0-9._-]{0,39}$/.test(f.codigo)) f.error = 'Código inválido';
      else if (f.descuento_tipo === 'porcentaje' && f.descuento_valor > 90) f.error = 'Descuento mayor a 90%';
      return f;
    });
  }

  const CAT_TXT = { papeleria: 'Papelería', bisuteria: 'Bisutería', novedades: 'Novedades' };
  function vistaPrevia() {
    const ok = im.filas.filter((f) => !f.error), mal = im.filas.length - ok.length;
    $('#importSummary').innerHTML = `<b>${ok.length}</b> listos para guardar` + (mal ? ` · <span class="err-txt">${mal} con error (no se guardarán, corrígelos o bórralos)</span>` : '') +
      '<br><span class="muted small">Si un código ya existe, se actualiza su nombre/precio y conserva su foto.</span>';
    const filas = [...im.filas.filter((f) => f.error), ...ok].slice(0, 300);
    $('#importTable').innerHTML = '<thead><tr><th>#</th><th>Código</th><th>Nombre</th><th>Cat.</th><th>Precio</th></tr></thead><tbody>' +
      filas.map((f) => `<tr class="${f.error ? 'bad' : ''}"><td>${f.fila}</td><td>${esc(f.codigo || 'auto')}</td><td>${esc(f.nombre)}${f.error ? `<br><small>⚠️ ${esc(f.error)}</small>` : ''}</td><td>${esc(CAT_TXT[f.categoria] || '—')}</td><td>${f.precio >= 0 ? money(f.precio) : '—'}${f.descuento_tipo !== 'ninguno' ? `<br><small>−${f.descuento_tipo === 'porcentaje' ? f.descuento_valor + '%' : money(f.descuento_valor)}</small>` : ''}</td></tr>`).join('') +
      (im.filas.length > 300 ? `<tr><td colspan="5" class="muted">…y ${im.filas.length - 300} más</td></tr>` : '') + '</tbody>';
    $('#importGo').textContent = `Guardar ${ok.length} productos`;
    $('#importGo').disabled = !ok.length;
  }

  function paso(n) {
    $('#importStep1').hidden = n !== 1; $('#importStep2').hidden = n !== 2;
    $('#importBack').hidden = n !== 2; $('#importProgress').hidden = true;
    $('#importError').textContent = '';
    $('#importGo').disabled = false;
    if (n === 1) $('#importGo').textContent = 'Revisar';
    im.done = false;
  }
  $('#btnImport').onclick = () => { closeAll(); paso(1); $('#importModal').showModal(); };
  $('#importBack').onclick = () => paso(1);
  $('#importFile').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) { $('#importError').textContent = 'El archivo es muy grande (máx. 3 MB).'; return; }
    let t = await f.text();
    if (t.includes('�')) t = new TextDecoder('windows-1252').decode(await f.arrayBuffer()); // CSV de Excel antiguo
    $('#importText').value = t;
  });

  function descargar(nombre, filas) {
    const csv = '﻿' + filas.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  $('#importForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    if (im.done) { $('#importModal').close(); return; }
    if (!$('#importStep1').hidden) {
      im.filas = interpretar(f.texto.value, f.catDefault.value);
      if (!im.filas.length) { $('#importError').textContent = 'Escribe o pega al menos un producto.'; return; }
      paso(2); vistaPrevia(); return;
    }
    const ok = im.filas.filter((r) => !r.error);
    const go = $('#importGo'), back = $('#importBack'), bar = $('#importProgress');
    go.disabled = back.disabled = true; bar.hidden = false;
    const res = { creados: 0, actualizados: 0, errores: [], codigos: [] };
    const BLOQUE = 200;
    try {
      for (let i = 0; i < ok.length; i += BLOQUE) {
        go.textContent = `Guardando ${Math.min(i + BLOQUE, ok.length)} de ${ok.length}…`;
        $('span', bar).style.width = `${Math.round((i / ok.length) * 100)}%`;
        const r = await api('/api/admin/import', { method: 'POST', body: { filas: ok.slice(i, i + BLOQUE) } });
        res.creados += r.creados; res.actualizados += r.actualizados; res.errores.push(...r.errores); res.codigos.push(...r.codigos);
      }
      $('span', bar).style.width = '100%';
    } catch (ex) {
      $('#importError').textContent = `Se detuvo: ${ex.message}. Lo que ya se guardó, guardado está; puedes volver a intentar (no se duplica si los productos tienen código).`;
    }
    const porFila = new Map(res.codigos.map((c) => [c.fila, c.codigo]));
    ok.forEach((r) => { if (porFila.has(r.fila)) r.codigo = porFila.get(r.fila); });
    $('#importSummary').innerHTML = `✅ <b>${res.creados}</b> nuevos · <b>${res.actualizados}</b> actualizados` +
      (res.errores.length ? ` · <span class="err-txt">${res.errores.length} con error</span>` : '') +
      '<br><button type="button" class="linkish" id="importCodes">⬇️ Descargar lista con sus códigos (para etiquetas)</button>';
    $('#importCodes').onclick = () => descargar('productos-con-codigo.csv', [['codigo', 'nombre', 'categoria', 'precio'], ...ok.filter((r) => porFila.has(r.fila)).map((r) => [r.codigo, r.nombre, r.categoria, r.precio])]);
    if (res.errores.length) $('#importTable').innerHTML = '<tbody>' + res.errores.map((x) => `<tr class="bad"><td>${x.fila}</td><td colspan="4">${esc(x.error)}</td></tr>`).join('') + '</tbody>';
    go.disabled = false; back.disabled = false; go.textContent = 'Listo'; im.done = true;
    if (res.creados + res.actualizados) { f.texto.value = ''; refreshAll(); }
  });

  // ----- Oferta destacada -----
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
