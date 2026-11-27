/* Kde TO je? – interaktívna mapa pamiatok Topoľčian */
(function () {
  'use strict';

  const TRASY = {
    centrum:    { nazov: 'Centrum',          info: 'Trasa Centrum · 1,3 km · cca 40 min' },
    krusovska:  { nazov: 'Krušovská ulica',  info: 'Trasa Krušovská ulica · 1,1 km · cca 40 min' },
    stummerova: { nazov: 'Stummerova ulica', info: 'Trasa Stummerova ulica · 1,7 km · cca 60 min' },
  };
  const TYPY = { sakralna: 'Kostol / kaplnka', vila: 'Vila', budova: 'Historická budova', cintorin: 'Cintorín', muzeum: 'Múzeum' };
  const POI_ZNAK = { info: 'i', bus: 'B', vlak: 'V', kino: 'K', plavaren: 'P' };

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;

  const state = { trasa: 'vsetky', typ: '', q: '', activeId: null, items: [], visible: [], routes: {}, me: null };

  const fmtDist = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`);
  const fmtWalk = (m) => `${Math.max(1, Math.round(m / 75))} min pešo`; // ~4,5 km/h

  // ---------- mapa ----------
  const map = L.map('map', { zoomControl: false, tap: true }).setView([48.5590, 18.1720], 15);
  L.control.zoom({ position: 'topright', zoomInTitle: 'Priblížiť', zoomOutTitle: 'Oddialiť' }).addTo(map);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  map.attributionControl.setPrefix(false);

  const routeLayer = L.layerGroup().addTo(map);
  const markerLayer = L.layerGroup().addTo(map);
  const poiLayer = L.layerGroup().addTo(map);

  function pinIcon(p, active) {
    const cls = ['pin', p.trasa, p.presnost === 'priblizna' ? 'approx' : '', active ? 'active' : ''].join(' ');
    return L.divIcon({
      className: '',
      html: `<div class="${cls}"><div class="pin-box">${esc(p.cislo)}</div></div>`,
      iconSize: [30, 34], iconAnchor: [4, 34], tooltipAnchor: [14, -22],
    });
  }

  // ---------- načítanie dát ----------
  Promise.all([
    fetch('data/pamiatky.geojson').then((r) => r.json()),
    fetch('data/miesta.geojson').then((r) => r.json()).catch(() => ({ features: [] })),
    fetch('data/trasy.geojson').then((r) => r.json()).catch(() => ({ features: [] })),
  ]).then(([pam, miesta, trasy]) => {
    loadRoutes(trasy);
    state.items = pam.features.map((f) => {
      const p = f.properties;
      const [lon, lat] = f.geometry.coordinates;
      const item = { ...p, lat, lon, hay: norm([p.nazov, p.adresa, p.popis, TRASY[p.trasa]?.nazov, TYPY[p.typ]].join(' ')) };
      item.marker = L.marker([lat, lon], { icon: pinIcon(p, false), title: p.nazov, riseOnHover: true })
        .bindTooltip(esc(p.nazov), { direction: 'right', className: 'tip' })
        .on('click', () => select(item.id, { pan: false }));
      return item;
    });
    miesta.features.forEach((f) => {
      const p = f.properties; const [lon, lat] = f.geometry.coordinates;
      L.marker([lat, lon], {
        icon: L.divIcon({ className: '', html: `<div class="poi">${POI_ZNAK[p.typ] || '•'}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
        title: p.nazov,
      }).bindPopup(`<strong>${esc(p.nazov)}</strong><br>${esc(p.adresa)}${p.presnost === 'priblizna' ? '<br><small>≈ približná poloha</small>' : ''}`).addTo(poiLayer);
    });
    render();
    const fromHash = decodeURIComponent(location.hash.slice(1));
    if (fromHash && state.items.some((i) => i.id === fromHash)) select(fromHash, { pan: true, zoom: 17 });
    else fitVisible();
  }).catch((e) => {
    console.error(e);
    $('#list').innerHTML = '<li style="padding:12px;color:#c00">Dáta sa nepodarilo načítať. Ak stránku otvárate priamo zo súboru, spustite ju cez webový server (pozri README).</li>';
  });

  // ---------- filtrovanie a zoznam ----------
  function matches(i) {
    if (state.trasa !== 'vsetky' && i.trasa !== state.trasa) return false;
    if (state.typ && i.typ !== state.typ) return false;
    if (state.q && !norm(state.q).split(/\s+/).every((w) => i.hay.includes(w))) return false;
    return true;
  }

  function render() {
    state.visible = state.items.filter(matches);
    markerLayer.clearLayers();
    state.visible.forEach((i) => markerLayer.addLayer(i.marker));
    renderRoutes();

    // v režime "Som tu" zoradíme zoznam podľa vzdialenosti
    const listed = state.me ? [...state.visible].sort((a, b) => a.dist - b.dist) : state.visible;
    $('#list').innerHTML = listed.map((i) => `
      <li data-id="${esc(i.id)}" class="${i.id === state.activeId ? 'active' : ''}">
        <button type="button">
          <span class="num bg-${i.trasa}">${esc(i.cislo)}</span>
          ${i.obrazky?.[0] ? `<img class="thumb" src="${esc(i.obrazky[0].src)}" alt="" loading="lazy">` : ''}
          <span class="txt"><strong>${esc(i.nazov)}${i.presnost === 'priblizna' ? '<span class="approx" title="Približná poloha">≈</span>' : ''}</strong>
          <span>${esc(i.adresa)}</span></span>
          ${state.me ? `<span class="dist">${fmtDist(i.dist)}</span>` : ''}
        </button>
      </li>`).join('');
    $('#empty').hidden = state.visible.length > 0;
    const r = state.routes[state.trasa];
    $('#trailInfo').innerHTML = state.trasa === 'vsetky'
      ? `${state.visible.length} z ${state.items.length} pamiatok · 3 prechádzkové trasy`
      : `<span class="trail-card"><i class="bar bg-${state.trasa}"></i><span>
           <strong>Trasa ${esc(TRASY[state.trasa].nazov)}</strong>
           <span>${r ? `${esc(r.props.dlzka)} · cca ${esc(r.props.cas)} pešo · ` : ''}${state.visible.length} zastávok</span>
         </span></span>`;
  }

  // ---------- trasy ----------
  function renderRoutes() {
    routeLayer.clearLayers();
    if (!$('#showTrasy').checked) return;
    Object.entries(state.routes).forEach(([k, r]) => {
      if (state.trasa !== 'vsetky' && state.trasa !== k) return;
      routeLayer.addLayer(r.casing); routeLayer.addLayer(r.line);
    });
  }
  function loadRoutes(gj) {
    const color = (k) => getComputedStyle(document.documentElement).getPropertyValue('--c-' + k).trim() || '#888';
    gj.features.forEach((f) => {
      const k = f.properties.id;
      const ll = f.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
      const casing = L.polyline(ll, { color: '#fff', weight: 9, opacity: .9, interactive: false, className: 'route-line' });
      const line = L.polyline(ll, { color: color(k), weight: 5, opacity: .95, className: 'route-line' });
      line.bindTooltip(`Trasa ${esc(f.properties.nazov)} · ${esc(f.properties.dlzka)} · ${esc(f.properties.cas)}`, { sticky: true, className: 'route-tip' });
      line.on('click', (e) => { L.DomEvent.stopPropagation(e); setTrasa(k); });
      state.routes[k] = { casing, line, props: f.properties };
    });
  }
  function setTrasa(k) {
    document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x.dataset.trasa === k));
    state.trasa = k;
    render(); fitVisible();
  }

  function fitVisible() {
    if (!state.visible.length) return;
    const b = L.latLngBounds(state.visible.map((i) => [i.lat, i.lon]));
    const r = state.routes[state.trasa];
    if (r && $('#showTrasy').checked) b.extend(r.line.getBounds());
    map.fitBounds(b, { padding: [40, 40], maxZoom: 17 });
  }

  $('#list').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-id]');
    if (!li) return;
    if (isMobile()) toggleList(false);
    select(li.dataset.id, { pan: true, zoom: 17 });
  });

  document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => setTrasa(c.dataset.trasa)));
  $('#showTrasy').addEventListener('change', renderRoutes);
  $('#typ').addEventListener('change', (e) => { state.typ = e.target.value; render(); fitVisible(); });
  $('#search').addEventListener('input', (e) => { state.q = e.target.value.trim(); render(); });
  $('#search').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && state.visible[0]) { if (isMobile()) toggleList(false); select(state.visible[0].id, { pan: true, zoom: 17 }); }
  });
  $('#showMiesta').addEventListener('change', (e) => { e.target.checked ? poiLayer.addTo(map) : poiLayer.remove(); });

  // ---------- mobilný zoznam ----------
  function toggleList(open) {
    const sb = $('#sidebar');
    const o = open ?? !sb.classList.contains('open');
    sb.classList.toggle('open', o);
    $('#btnList').setAttribute('aria-expanded', String(o));
    $('#btnList span').textContent = o ? 'Mapa' : 'Zoznam';
    if (o) closeDetail();
  }
  $('#btnList').addEventListener('click', () => toggleList());

  // ---------- detail ----------
  function select(id, { pan = true, zoom } = {}) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    if (state.activeId) {
      const prev = state.items.find((i) => i.id === state.activeId);
      prev && prev.marker.setIcon(pinIcon(prev, false)).setZIndexOffset(0);
    }
    state.activeId = id;
    item.marker.setIcon(pinIcon(item, true)).setZIndexOffset(1000);
    document.querySelectorAll('#list li').forEach((li) => li.classList.toggle('active', li.dataset.id === id));
    showDetail(item);
    history.replaceState(null, '', '#' + encodeURIComponent(id));
    if (pan) {
      const z = Math.max(map.getZoom(), zoom || 16);
      // posun mapy tak, aby bod nebol schovaný pod kartou
      const pt = map.project([item.lat, item.lon], z);
      if (isMobile()) pt.y += map.getSize().y * 0.25;
      else pt.x -= 200;
      map.setView(map.unproject(pt, z), z, { animate: true });
    }
  }

  function showDetail(i) {
    const idx = state.visible.findIndex((v) => v.id === i.id);
    const prev = state.visible[idx - 1], next = state.visible[idx + 1];
    const nav = `https://www.google.com/maps/dir/?api=1&destination=${i.lat},${i.lon}&travelmode=walking`;
    const imgs = i.obrazky || [];
    $('#detailBody').innerHTML = `
      ${imgs.length ? `<div class="gallery ${imgs.length > 1 ? 'many' : ''}">${imgs.map((o, n) =>
        `<button type="button" data-n="${n}" aria-label="Zväčšiť obrázok"><img src="${esc(o.src)}" alt="${esc(i.nazov)}"></button>`).join('')}</div>` : ''}
      <div class="detail-head">
        <span class="detail-label bg-${i.trasa}">${esc(i.cislo)} · ${esc(TRASY[i.trasa]?.nazov)}</span>
        <h2>${esc(i.nazov)}</h2>
        <p class="addr">${esc(i.adresa)} · ${esc(TYPY[i.typ] || '')}</p>
      </div>
      <div class="body">
        <p>${esc(i.popis)}</p>
        ${i.presnost === 'priblizna' ? `<p class="note">≈ Približná poloha. ${esc(i.poznamka || '')}</p>` : ''}
        ${i.odkazy?.length ? `<ul class="links">${i.odkazy.map((o) => `<li><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.nazov)}</a></li>`).join('')}</ul>` : ''}
        <div class="actions">
          <a class="btn primary" href="${nav}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l7 19-7-4-7 4z" fill="currentColor"/></svg>Navigovať</a>
          <button class="btn" type="button" id="btnShare">Zdieľať</button>
        </div>
      </div>
      <div class="nav-row">
        <button type="button" data-go="${prev ? esc(prev.id) : ''}" ${prev ? '' : 'disabled'}>‹ Predchádzajúca</button>
        <button type="button" data-go="${next ? esc(next.id) : ''}" ${next ? '' : 'disabled'}>Ďalšia ›</button>
      </div>`;
    const d = $('#detail');
    d.hidden = false;
    d.querySelector('.detail-scroll').scrollTop = 0;
    document.body.classList.add('has-detail');

    d.querySelectorAll('.gallery button').forEach((b) => b.addEventListener('click', () => openLightbox(imgs[+b.dataset.n], i.nazov)));
    d.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => b.dataset.go && select(b.dataset.go, { pan: true })));
    $('#btnShare').addEventListener('click', async () => {
      const url = location.href;
      try {
        if (navigator.share) await navigator.share({ title: i.nazov + ' – Kde TO je?', url });
        else { await navigator.clipboard.writeText(url); $('#btnShare').textContent = 'Odkaz skopírovaný ✓'; }
      } catch (_) { /* používateľ zrušil */ }
    });
  }

  function closeDetail() {
    $('#detail').hidden = true;
    document.body.classList.remove('has-detail');
    if (state.activeId) {
      const prev = state.items.find((i) => i.id === state.activeId);
      prev && prev.marker.setIcon(pinIcon(prev, false)).setZIndexOffset(0);
      document.querySelectorAll('#list li.active').forEach((li) => li.classList.remove('active'));
    }
    state.activeId = null;
    history.replaceState(null, '', location.pathname + location.search);
  }
  $('#detailClose').addEventListener('click', closeDetail);
  map.on('click', closeDetail);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#lightbox').hidden) $('#lightbox').hidden = true; else closeDetail();
  });

  // ---------- lightbox ----------
  function openLightbox(o, alt) {
    const lb = $('#lightbox');
    lb.querySelector('img').src = o.src; lb.querySelector('img').alt = alt;
    lb.querySelector('p').textContent = o.popis || '';
    lb.hidden = false;
  }
  $('#lightbox').addEventListener('click', () => { $('#lightbox').hidden = true; });

  // ---------- režim "Som tu" ----------
  const meLayer = L.layerGroup();
  let meDot = null, meAcc = null, firstFix = true, nearest = null;
  const btnLoc = $('#btnLocate');

  function startSomTu() {
    if (!('geolocation' in navigator)) { alert('Tento prehliadač nepodporuje zisťovanie polohy.'); return; }
    firstFix = true;
    btnLoc.classList.add('loading');
    btnLoc.setAttribute('aria-pressed', 'true');
    meLayer.addTo(map);
    map.locate({ watch: true, setView: false, enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  }
  function stopSomTu() {
    map.stopLocate();
    meLayer.remove(); meLayer.clearLayers(); meDot = meAcc = null;
    btnLoc.classList.remove('loading');
    btnLoc.setAttribute('aria-pressed', 'false');
    $('#nearest').hidden = true;
    state.me = null;
    state.items.forEach((i) => { i.dist = null; });
    render();
  }
  btnLoc.addEventListener('click', () => (state.me ? stopSomTu() : startSomTu()));
  $('#nearestOff').addEventListener('click', stopSomTu);
  $('#nearestOpen').addEventListener('click', () => nearest && select(nearest.id, { pan: true, zoom: 17 }));

  map.on('locationfound', (e) => {
    btnLoc.classList.remove('loading');
    state.me = e.latlng;
    if (!meDot) {
      meAcc = L.circle(e.latlng, { radius: e.accuracy, className: 'me-acc', interactive: false }).addTo(meLayer);
      meDot = L.marker(e.latlng, { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), interactive: false, zIndexOffset: 2000 }).addTo(meLayer);
    } else { meDot.setLatLng(e.latlng); meAcc.setLatLng(e.latlng).setRadius(e.accuracy); }

    state.items.forEach((i) => { i.dist = e.latlng.distanceTo([i.lat, i.lon]); });
    const pool = state.visible.length ? state.visible : state.items;
    nearest = pool.reduce((a, b) => (b.dist < a.dist ? b : a), pool[0]);
    if (nearest) {
      $('#nearestName').textContent = nearest.nazov;
      $('#nearestDist').textContent = `${fmtDist(nearest.dist)} · ${fmtWalk(nearest.dist)}`;
      $('#nearest').hidden = false;
    }
    render();
    if (firstFix) {
      firstFix = false;
      // ak je používateľ ďaleko od Topoľčian, ukážeme len jeho polohu a najbližšiu pamiatku
      if (nearest && nearest.dist < 20000) map.fitBounds(L.latLngBounds([e.latlng, [nearest.lat, nearest.lon]]), { padding: [80, 80], maxZoom: 17 });
      else map.setView(e.latlng, 15);
    }
  });
  map.on('locationerror', (e) => {
    stopSomTu();
    alert(e.code === 1 ? 'Prístup k polohe je zakázaný. Povoľte ho v nastaveniach prehliadača.' : 'Polohu sa nepodarilo zistiť. Skúste to znova vonku alebo so zapnutou GPS.');
  });

  // ---------- offline / PWA ----------
  const updOnline = () => { $('#offlineBadge').hidden = navigator.onLine; };
  window.addEventListener('online', updOnline); window.addEventListener('offline', updOnline); updOnline();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW', e)));
  }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#btnInstall').hidden = false; });
  window.addEventListener('appinstalled', () => { $('#btnInstall').hidden = true; installEvt = null; });
  $('#btnInstall').addEventListener('click', async () => {
    if (!installEvt) return;
    installEvt.prompt();
    await installEvt.userChoice.catch(() => {});
    installEvt = null; $('#btnInstall').hidden = true;
  });
})();
