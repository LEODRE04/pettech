/* PetTech: catálogo, selector por necesidad y pedido por WhatsApp. Sin dependencias. */
(function () {
  'use strict';

  var WHATSAPP = '51952189249';
  var FREE_SHIPPING_FROM = 99;
  var STORAGE_KEY = 'pettech-pedido-v1';

  var PRODUCTS = [
    {
      id: 'pad', tarea: 'El pipí fuera de lugar', nombre: 'Pee Pad lavable',
      para: 'Para perros, en entrenamiento o mayores',
      img: 'img/pad.jpg', alt: 'Cachorro beagle echado sobre un pee pad lavable gris',
      desc: 'Se lava en lavadora y se vuelve a usar por años. Adiós a los pañales desechables.',
      puntos: ['Lavadora y secadora', 'Absorbe y retiene el olor', 'No deja pasar la orina al piso'],
      variants: [
        { id: 'plomo', label: 'Plomo 70×80 cm', price: 110 },
        { id: 'clasico', label: 'Clásico 80×90 cm', price: 120 },
        { id: 'periodico', label: 'Periódico 80×90 cm', price: 130 }
      ]
    },
    {
      id: 'agua', tarea: 'Que tome poca agua', nombre: 'Bebedero automático',
      para: 'Para perros y gatos',
      img: 'img/bebedero.jpg', alt: 'Gato atigrado tomando agua de un bebedero automático',
      desc: 'El agua en movimiento invita a tomar más, y siempre está fresca.',
      puntos: ['Agua siempre en circulación', 'Ideal si toma poca agua', 'Agua fresca todo el día'],
      price: 207
    },
    {
      id: 'comida', tarea: 'Sus comidas cuando no estoy', nombre: 'Alimentador con cámara',
      para: 'Para perros y gatos',
      img: 'img/alimentador.jpg', alt: 'Corgi junto a un alimentador automático con cámara',
      desc: 'Programa porciones y horarios, y mírala comer desde tu celular.',
      puntos: ['Porciones y horarios programados', 'Cámara para verla en vivo', 'Control desde la app'],
      price: 595
    },
    {
      id: 'arena', tarea: 'Limpiar el arenero', nombre: 'Arenero automático Catlink Pro-X',
      para: 'Para gatos',
      img: 'img/arenero.jpg', alt: 'Gato junto a un arenero automático blanco',
      desc: 'Se limpia solo después de cada uso. Tú solo cambias la bolsa.',
      puntos: ['Limpieza automática', 'Control desde la app', 'Menos olor en casa'],
      price: 1890
    }
  ];

  // Extractos de reseñas reales de Google (tecnopets.pe), 5 estrellas.
  var REVIEWS = [
    { texto: 'Los pee pad son excelentes!! En verdad una solución para dejar de comprar pañales descartables.', autor: 'Alicia Castillo S.', producto: 'Pee Pad lavable' },
    { texto: 'Este producto es 10/10, es tal cual lo dicen, retiene olores y no deja pasar la pis al piso.', autor: 'Angela Ivonne Baldeon Aliaga', producto: 'Pee Pad lavable' },
    { texto: 'Compré el catlink luxury pro ya casi un año y todo funciona muy bien.', autor: 'Jimmy Alberto Alcantara Zapatel', producto: 'Arenero Catlink' },
    { texto: 'Los Peepads son buenísimos, ya los he usado más de 3 años y tengo 2 perritas.', autor: 'Mi Loz', producto: 'Pee Pad lavable' },
    { texto: 'Excelente pañal reutilizable, he usado otras marcas también pero de Tecnopets tiene mucha mejor absorción.', autor: 'Seungseo Choi', producto: 'Pee Pad lavable' },
    { texto: 'Excelente y práctico, lo mejor para mis perritos ancianos.', autor: 'Carolina Rios Schaaf', producto: 'Pee Pad lavable' },
    { texto: 'He usado el pad durante más de dos años y me ha ido muy bien.', autor: 'Milagros Espinoza', producto: 'Pee Pad lavable' }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var soles = function (n) { return 'S/' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); };
  var waLink = function (msg) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg); };
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var priceOf = function (p, variantId) {
    if (!p.variants) return p.price;
    var v = p.variants.filter(function (x) { return x.id === variantId; })[0] || p.variants[0];
    return v.price;
  };
  var variantLabel = function (p, variantId) {
    if (!p.variants) return '';
    var v = p.variants.filter(function (x) { return x.id === variantId; })[0] || p.variants[0];
    return v.label;
  };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var icon = function (id, size) { return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; };

  /* ---------- estado ---------- */
  var state = {
    sel: 'pad',
    variant: {},   // por producto
    qty: 1,
    cart: load()
  };

  function load() {
    try { var c = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(c) ? c.filter(function (i) { return byId(i.id); }) : []; }
    catch (e) { return []; }
  }
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (e) { /* modo privado */ } }

  /* ---------- selector por necesidad ---------- */
  var tasksEl = $('[data-tasks]');
  tasksEl.innerHTML = PRODUCTS.map(function (p) {
    return '<button class="task" type="button" role="tab" id="tab-' + p.id + '" aria-controls="feature" data-task="' + p.id + '">' + esc(p.tarea) + '</button>';
  }).join('');
  $('[data-feature]').id = 'feature';

  tasksEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-task]');
    if (b) select(b.getAttribute('data-task'), true);
  });
  tasksEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var i = PRODUCTS.findIndex(function (p) { return p.id === state.sel; });
    i = (i + (e.key === 'ArrowRight' ? 1 : -1) + PRODUCTS.length) % PRODUCTS.length;
    select(PRODUCTS[i].id, true);
    $('#tab-' + PRODUCTS[i].id).focus();
  });

  function select(id, animate) {
    if (!byId(id)) id = 'pad';
    var changed = state.sel !== id;
    state.sel = id;
    if (changed) state.qty = 1;
    renderFeature(animate && changed);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  function renderFeature(animate) {
    var p = byId(state.sel);
    var vId = state.variant[p.id] || (p.variants ? p.variants[0].id : null);
    $$('[data-task]').forEach(function (b) {
      var on = b.getAttribute('data-task') === p.id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    var f = $('[data-feature]');
    f.setAttribute('aria-labelledby', 'tab-' + p.id);
    var img = $('[data-f-img]');
    img.src = p.img; img.alt = p.alt;
    $('[data-f-para]').textContent = p.para;
    $('[data-f-name]').textContent = p.nombre;
    $('[data-f-desc]').textContent = p.desc;
    $('[data-f-points]').innerHTML = p.puntos.map(function (t) { return '<li>' + icon('i-check') + esc(t) + '</li>'; }).join('');

    var vWrap = $('[data-f-variants]');
    if (p.variants) {
      vWrap.hidden = false;
      $('[data-f-variant-list]').innerHTML = p.variants.map(function (v) {
        return '<button type="button" class="variant" role="radio" aria-checked="' + (v.id === vId) + '" data-variant="' + v.id + '">' + esc(v.label) + '</button>';
      }).join('');
    } else {
      vWrap.hidden = true;
    }

    var unit = priceOf(p, vId);
    $('[data-f-price]').textContent = soles(unit * state.qty);
    $('[data-f-qty-val]').textContent = state.qty;
    $('[data-f-qty="-1"]').disabled = state.qty <= 1;

    var detalle = p.nombre + (vId ? ' (' + variantLabel(p, vId) + ')' : '');
    $('[data-f-wa]').href = waLink('Hola PetTech, quiero ' + state.qty + ' × ' + detalle + ' de ' + soles(unit) + ' c/u. ¿Tienen stock?');

    if (animate) { f.classList.remove('swap'); void f.offsetWidth; f.classList.add('swap'); }
  }

  $('[data-f-variant-list]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-variant]');
    if (!b) return;
    state.variant[state.sel] = b.getAttribute('data-variant');
    renderFeature(false);
  });
  $$('[data-f-qty]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.qty = Math.max(1, Math.min(20, state.qty + Number(b.getAttribute('data-f-qty'))));
      renderFeature(false);
    });
  });
  $('[data-f-add]').addEventListener('click', function () {
    var p = byId(state.sel);
    addToCart(p.id, state.variant[p.id] || (p.variants ? p.variants[0].id : null), state.qty);
    state.qty = 1;
    renderFeature(false);
  });

  /* ---------- grilla de productos ---------- */
  $('[data-products]').innerHTML = PRODUCTS.map(function (p) {
    var price = p.variants ? 'Desde ' + soles(p.variants[0].price) : soles(p.price);
    return '<article class="card">' +
      '<div class="card__img"><img src="' + p.img + '" alt="' + esc(p.alt) + '" loading="lazy" width="600" height="450"></div>' +
      '<div class="card__body">' +
        '<h3 class="card__name">' + esc(p.nombre) + '</h3>' +
        '<p class="card__price">' + price + '</p>' +
        '<div class="card__actions">' +
          '<button type="button" class="card__more" data-see="' + p.id + '">Ver detalle</button>' +
          '<button type="button" class="btn btn--navy card__add" data-quick-add="' + p.id + '">' + icon('i-plus', 16) + 'Agregar</button>' +
        '</div>' +
      '</div></article>';
  }).join('');

  $('[data-products]').addEventListener('click', function (e) {
    var see = e.target.closest('[data-see]');
    var add = e.target.closest('[data-quick-add]');
    if (see) {
      select(see.getAttribute('data-see'), true);
      $('#inicio').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (add) {
      var p = byId(add.getAttribute('data-quick-add'));
      addToCart(p.id, p.variants ? p.variants[0].id : null, 1);
    }
  });

  /* ---------- reseñas ---------- */
  $('[data-reviews]').innerHTML = REVIEWS.map(function (r) {
    return '<figure class="review">' +
      '<span class="stars" aria-label="5 de 5 estrellas">' + [1, 2, 3, 4, 5].map(function () { return icon('i-star', 16); }).join('') + '</span>' +
      '<blockquote>“' + esc(r.texto) + '”</blockquote>' +
      '<figcaption><strong>' + esc(r.autor) + '</strong>Sobre ' + esc(r.producto) + '</figcaption>' +
      '</figure>';
  }).join('');

  /* ---------- pedido ---------- */
  var dialog = $('[data-cart]');

  function addToCart(id, variantId, qty) {
    var line = state.cart.filter(function (i) { return i.id === id && i.v === variantId; })[0];
    if (line) line.q = Math.min(20, line.q + qty);
    else state.cart.push({ id: id, v: variantId, q: qty });
    save();
    renderCart();
    var p = byId(id);
    toast(p.nombre + (variantId ? ' (' + variantLabel(p, variantId) + ')' : '') + ' agregado');
    var c = $('[data-cart-count]');
    c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }

  function totals() {
    var count = 0, total = 0;
    state.cart.forEach(function (i) { var p = byId(i.id); count += i.q; total += priceOf(p, i.v) * i.q; });
    return { count: count, total: total };
  }

  function renderCart() {
    var t = totals();
    var count = $('[data-cart-count]');
    count.hidden = t.count === 0;
    count.textContent = t.count;
    $('[data-open-cart].cart-btn').setAttribute('aria-label', t.count ? 'Ver tu pedido, ' + t.count + ' productos' : 'Ver tu pedido');
    var fab = $('.cart-fab');
    fab.hidden = t.count === 0;
    $('[data-cart-fab-total]').textContent = soles(t.total);

    var empty = t.count === 0;
    $('[data-cart-empty]').hidden = !empty;
    $('[data-cart-foot]').hidden = empty;
    $('[data-cart-items]').innerHTML = state.cart.map(function (i, idx) {
      var p = byId(i.id);
      var unit = priceOf(p, i.v);
      return '<li class="cart-item">' +
        '<img src="' + p.img + '" alt="">' +
        '<div><div class="cart-item__name">' + esc(p.nombre) + '</div>' +
          (i.v ? '<div class="cart-item__var">' + esc(variantLabel(p, i.v)) + '</div>' : '') +
          '<div class="cart-item__price">' + soles(unit * i.q) + '</div></div>' +
        '<div class="cart-item__side">' +
          '<div class="qty" aria-label="Cantidad de ' + esc(p.nombre) + '">' +
            '<button type="button" class="qty__btn" data-line="' + idx + '" data-d="-1" aria-label="Quitar uno"' + (i.q <= 1 ? ' disabled' : '') + '>' + icon('i-minus', 14) + '</button>' +
            '<output class="qty__val">' + i.q + '</output>' +
            '<button type="button" class="qty__btn" data-line="' + idx + '" data-d="1" aria-label="Agregar uno">' + icon('i-plus', 14) + '</button>' +
          '</div>' +
          '<button type="button" class="cart-item__rm" data-rm="' + idx + '" aria-label="Quitar ' + esc(p.nombre) + ' del pedido">' + icon('i-trash', 18) + '</button>' +
        '</div></li>';
    }).join('');

    var falta = FREE_SHIPPING_FROM - t.total;
    $('[data-cart-ship]').textContent = falta > 0
      ? 'Te faltan ' + soles(falta) + ' para el envío gratis en Lima.'
      : 'Tu pedido tiene envío gratis en Lima.';
    $('[data-cart-total]').textContent = soles(t.total);
  }

  $('[data-cart-items]').addEventListener('click', function (e) {
    var q = e.target.closest('[data-line]');
    var rm = e.target.closest('[data-rm]');
    if (q) {
      var line = state.cart[Number(q.getAttribute('data-line'))];
      line.q = Math.max(1, Math.min(20, line.q + Number(q.getAttribute('data-d'))));
    }
    if (rm) state.cart.splice(Number(rm.getAttribute('data-rm')), 1);
    if (q || rm) { save(); renderCart(); }
  });

  $$('[data-open-cart]').forEach(function (b) {
    b.addEventListener('click', function () {
      toastEl.classList.remove('show');
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    });
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  $('[data-go-products]').addEventListener('click', function () {
    setTimeout(function () { $('#productos').scrollIntoView(); }, 50);
  });

  // datos del cliente recordados
  var nameIn = $('#c-name'), distIn = $('#c-dist');
  try { var who = JSON.parse(localStorage.getItem(STORAGE_KEY + '-cliente')) || {}; nameIn.value = who.n || ''; distIn.value = who.d || ''; } catch (e) { /* */ }

  $('[data-cart-send]').addEventListener('click', function () {
    var t = totals();
    if (!t.count) return;
    try { localStorage.setItem(STORAGE_KEY + '-cliente', JSON.stringify({ n: nameIn.value.trim(), d: distIn.value.trim() })); } catch (e) { /* */ }
    var lines = state.cart.map(function (i) {
      var p = byId(i.id);
      return '• ' + i.q + ' × ' + p.nombre + (i.v ? ' (' + variantLabel(p, i.v) + ')' : '') + ': ' + soles(priceOf(p, i.v) * i.q);
    });
    var msg = 'Hola PetTech, quiero hacer este pedido:\n\n' + lines.join('\n') +
      '\n\nTotal referencial: ' + soles(t.total) +
      (nameIn.value.trim() ? '\nNombre: ' + nameIn.value.trim() : '') +
      (distIn.value.trim() ? '\nDistrito o ciudad: ' + distIn.value.trim() : '') +
      '\n\n¿Me confirman stock y envío?';
    window.open(waLink(msg), '_blank', 'noopener');
  });

  /* ---------- general ---------- */
  $$('[data-wa-general]').forEach(function (a) { a.href = waLink('Hola PetTech, quiero asesoría para mi mascota'); });

  var toastEl = $('[data-toast]'), toastT;
  function toast(text) {
    toastEl.innerHTML = icon('i-check') + '<span></span>';
    toastEl.querySelector('span').textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  var menuBtn = $('[data-menu]'), nav = $('#nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  var header = $('.header');
  new IntersectionObserver(function (en) { header.classList.toggle('is-scrolled', !en[0].isIntersecting); })
    .observe($('.topbar'));

  // inicio: #pad, #agua, #comida, #arena abren ese producto
  var fromHash = location.hash.replace('#', '');
  select(byId(fromHash) ? fromHash : 'pad', false);
  if (byId(fromHash)) $('#inicio').scrollIntoView();
  renderCart();
})();
