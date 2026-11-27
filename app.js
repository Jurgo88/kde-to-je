/* Kde TO je? – interaktívna mapa pamiatok Topoľčian */
(function () {
  'use strict';

  // ---------- preklady ----------
  const I18N = {
    sk: {
      title: 'Kde TO je? – Historické pamiatky mesta Topoľčany',
      head1: 'Historické pamiatky', head2: 'mesta Topoľčany',
      list: 'Zoznam', map: 'Mapa', install: 'Inštalovať', search: 'Hľadať pamiatku, ulicu…',
      all: 'Všetky', allTypes: 'Všetky typy', places: 'Užitočné miesta', routes: 'Trasy',
      count: (n, t) => `${n} z ${t} pamiatok · 3 prechádzkové trasy`,
      trail: 'Trasa', stops: (n) => `${n} zastávok`, walk: 'pešo', approxTitle: 'Približná poloha',
      startTour: 'Spustiť prehliadku', empty: 'Nič sme nenašli. Skúste iný výraz.',
      navigate: 'Navigovať', share: 'Zdieľať', copied: 'Odkaz skopírovaný ✓', prev: '‹ Predchádzajúca', next: 'Ďalšia ›',
      approxNote: '≈ Približná poloha.', approxSmall: '≈ približná poloha', close: 'Zavrieť', zoomImg: 'Zväčšiť obrázok',
      somtu: 'Som tu', nearest: 'Najbližšia pamiatka', offline: 'Offline režim', minWalk: (m) => `${m} min pešo`,
      geoNo: 'Tento prehliadač nepodporuje zisťovanie polohy.',
      geoDenied: 'Prístup k polohe je zakázaný. Povoľte ho v nastaveniach prehliadača.',
      geoFail: 'Polohu sa nepodarilo zistiť. Skúste to znova vonku alebo so zapnutou GPS.',
      loadFail: 'Dáta sa nepodarilo načítať. Ak stránku otvárate priamo zo súboru, spustite ju cez webový server (pozri README).',
      tourStop: (i, n) => `Zastávka ${i} z ${n}`, tourEnd: 'Koniec prehliadky', tourHere: 'Ste na mieste', tourTo: 'k zastávke',
      tourDone: 'Prešli ste celú trasu. Ďakujeme!', endTour: 'Ukončiť prehliadku', open: 'Otvoriť',
      credits: 'Podľa tlačenej mapy <em>Kde TO je?</em> (2019) · Vytvoril: Peter Zigo · Text: Dominika Bačiková · Editor: Lucia Holienčinová.<br>Mapové podklady © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. Body označené ≈ majú približnú polohu.<br><a href="qr.html">QR kódy na tlač</a>',
      zoomIn: 'Priblížiť', zoomOut: 'Oddialiť',
      trasy: { centrum: 'Centrum', krusovska: 'Krušovská ulica', stummerova: 'Stummerova ulica' },
      chips: { centrum: 'Centrum', krusovska: 'Krušovská', stummerova: 'Stummerova' },
      typy: { sakralna: 'Kostol / kaplnka', vila: 'Vila', budova: 'Historická budova', cintorin: 'Cintorín', muzeum: 'Múzeum' },
      typyF: { sakralna: 'Kostoly a kaplnky', vila: 'Vily', budova: 'Historické budovy', cintorin: 'Cintoríny', muzeum: 'Múzeá' },
    },
    en: {
      title: 'Kde TO je? – Historic monuments of Topoľčany',
      head1: 'Historic monuments', head2: 'of Topoľčany',
      list: 'List', map: 'Map', install: 'Install', search: 'Search monument, street…',
      all: 'All', allTypes: 'All types', places: 'Useful places', routes: 'Routes',
      count: (n, t) => `${n} of ${t} monuments · 3 walking routes`,
      trail: 'Route', stops: (n) => `${n} stops`, walk: 'walk', approxTitle: 'Approximate location',
      startTour: 'Start guided tour', empty: 'Nothing found. Try another word.',
      navigate: 'Navigate', share: 'Share', copied: 'Link copied ✓', prev: '‹ Previous', next: 'Next ›',
      approxNote: '≈ Approximate location.', approxSmall: '≈ approximate location', close: 'Close', zoomImg: 'Enlarge image',
      somtu: "I'm here", nearest: 'Nearest monument', offline: 'Offline mode', minWalk: (m) => `${m} min walk`,
      geoNo: 'This browser cannot determine your location.',
      geoDenied: 'Location access is blocked. Please allow it in your browser settings.',
      geoFail: 'Your location could not be determined. Try again outdoors or with GPS on.',
      loadFail: 'Data could not be loaded. If you opened the page from a file, run it from a web server (see README).',
      tourStop: (i, n) => `Stop ${i} of ${n}`, tourEnd: 'End of tour', tourHere: 'You have arrived', tourTo: 'to this stop',
      tourDone: 'You have completed the route. Thank you!', endTour: 'End tour', open: 'Open',
      credits: 'Based on the printed map <em>Kde TO je?</em> (2019) · Design: Peter Zigo · Text: Dominika Bačiková · Editor: Lucia Holienčinová.<br>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. Points marked ≈ are approximate.<br><a href="qr.html">Printable QR codes</a>',
      zoomIn: 'Zoom in', zoomOut: 'Zoom out',
      trasy: { centrum: 'Town centre', krusovska: 'Krušovská Street', stummerova: 'Stummerova Street' },
      chips: { centrum: 'Centre', krusovska: 'Krušovská', stummerova: 'Stummerova' },
      typy: { sakralna: 'Church / chapel', vila: 'Villa', budova: 'Historic building', cintorin: 'Cemetery', muzeum: 'Museum' },
      typyF: { sakralna: 'Churches & chapels', vila: 'Villas', budova: 'Historic buildings', cintorin: 'Cemeteries', muzeum: 'Museums' },
    },
  };
  const DLZKA = { centrum: ['1,3 km', '40 min'], krusovska: ['1,1 km', '40 min'], stummerova: ['1,7 km', '60 min'] };
  const POI_ZNAK = { info: 'i', bus: 'B', vlak: 'V', kino: 'K', plavaren: 'P' };

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };

  const qsLang = new URLSearchParams(location.search).get('lang');
  let lang = ['sk', 'en'].includes(qsLang) ? qsLang : store.get('lang') || (/^(sk|cs)/i.test(navigator.language || 'sk') ? 'sk' : 'en');
  const T = () => I18N[lang];
  // pole v jazyku: nazov / nazov_en …
  const L10 = (o, k) => (lang === 'en' && o[k + '_en']) || o[k];

  const state = { trasa: 'vsetky', typ: '', q: '', activeId: null, items: [], visible: [], routes: {}, me: null, poi: [], tour: null };

  const fmtDist = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', lang === 'sk' ? ',' : '.')} km`);
  const fmtWalk = (m) => T().minWalk(Math.max(1, Math.round(m / 75))); // ~4,5 km/h
  const fmtKm = (s) => (lang === 'en' ? s.replace(',', '.') : s);

  // ---------- mapa ----------
  const map = L.map('map', { zoomControl: false, tap: true }).setView([48.5590, 18.1720], 15);
  const zoomCtl = L.control.zoom({ position: 'topright' }).addTo(map);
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

  // ---------- jazyk ----------
  function applyLang() {
    const t = T();
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t[el.dataset.i18nPh]; });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t[el.dataset.i18nTitle]; el.setAttribute('aria-label', t[el.dataset.i18nTitle]); });
    document.querySelectorAll('.chip[data-trasa]').forEach((c) => {
      const k = c.dataset.trasa;
      c.lastChild.textContent = k === 'vsetky' ? t.all : t.chips[k];
    });
    $('#typ').querySelectorAll('option').forEach((o) => { o.textContent = o.value ? t.typyF[o.value] : t.allTypes; });
    $('#credits').innerHTML = t.credits;
    $('#btnLang').textContent = lang === 'sk' ? 'EN' : 'SK';
    $('#btnLang').title = lang === 'sk' ? 'English' : 'Slovensky';
    $('#btnList span').textContent = $('#sidebar').classList.contains('open') ? t.map : t.list;
    const zi = document.querySelector('.leaflet-control-zoom-in'), zo = document.querySelector('.leaflet-control-zoom-out');
    if (zi) { zi.title = t.zoomIn; zo.title = t.zoomOut; }

    state.items.forEach((i) => {
      i.marker.setTooltipContent(esc(L10(i, 'nazov')));
      i.hay = norm([i.nazov, i.nazov_en, i.adresa, L10(i, 'popis'), t.trasy[i.trasa], t.typy[i.typ]].join(' '));
    });
    state.poi.forEach(({ m, p }) => m.setPopupContent(poiPopup(p)));
    Object.values(state.routes).forEach((r) => r.line.setTooltipContent(routeTip(r.props)));
  }
  $('#btnLang').addEventListener('click', () => {
    lang = lang === 'sk' ? 'en' : 'sk';
    store.set('lang', lang);
    const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    applyLang(); render();
    if (state.activeId) showDetail(state.items.find((i) => i.id === state.activeId));
    if (state.me) updateNearest();
    renderTour();
  });

  const poiPopup = (p) => `<strong>${esc(L10(p, 'nazov'))}</strong><br>${esc(p.adresa)}${p.presnost === 'priblizna' ? `<br><small>${T().approxSmall}</small>` : ''}`;
  const routeTip = (p) => `${T().trail} ${esc(T().trasy[p.id])} · ${fmtKm(DLZKA[p.id][0])} · ${DLZKA[p.id][1]}`;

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
      const item = { ...p, lat, lon };
      item.marker = L.marker([lat, lon], { icon: pinIcon(p, false), title: p.nazov, riseOnHover: true })
        .bindTooltip('', { direction: 'right', className: 'tip' })
        .on('click', () => select(item.id, { pan: false }));
      return item;
    });
    miesta.features.forEach((f) => {
      const p = f.properties; const [lon, lat] = f.geometry.coordinates;
      const m = L.marker([lat, lon], {
        icon: L.divIcon({ className: '', html: `<div class="poi">${POI_ZNAK[p.typ] || '•'}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }),
        title: p.nazov,
      }).bindPopup('').addTo(poiLayer);
      state.poi.push({ m, p });
    });
    applyLang();
    render();
    const fromHash = decodeURIComponent(location.hash.slice(1));
    if (fromHash && state.items.some((i) => i.id === fromHash)) select(fromHash, { pan: true, zoom: 17 });
    else fitVisible();
  }).catch((e) => {
    console.error(e);
    $('#list').innerHTML = `<li style="padding:12px;color:#c00">${T().loadFail}</li>`;
  });

  // ---------- filtrovanie a zoznam ----------
  function matches(i) {
    if (state.trasa !== 'vsetky' && i.trasa !== state.trasa) return false;
    if (state.typ && i.typ !== state.typ) return false;
    if (state.q && !norm(state.q).split(/\s+/).every((w) => i.hay.includes(w))) return false;
    return true;
  }

  function render() {
    const t = T();
    state.visible = state.items.filter(matches);
    markerLayer.clearLayers();
    state.visible.forEach((i) => markerLayer.addLayer(i.marker));
    renderRoutes();

    // v režime "Som tu" zoradíme zoznam podľa vzdialenosti (okrem prehliadky – tam platí poradie trasy)
    const listed = state.me && !state.tour ? [...state.visible].sort((a, b) => a.dist - b.dist) : state.visible;
    $('#list').innerHTML = listed.map((i) => `
      <li data-id="${esc(i.id)}" class="${i.id === state.activeId ? 'active' : ''}">
        <button type="button">
          <span class="num bg-${i.trasa}">${esc(i.cislo)}</span>
          ${i.obrazky?.[0] ? `<img class="thumb" src="${esc(i.obrazky[0].src)}" alt="" loading="lazy">` : ''}
          <span class="txt"><strong>${esc(L10(i, 'nazov'))}${i.presnost === 'priblizna' ? `<span class="approx" title="${t.approxTitle}">≈</span>` : ''}</strong>
          <span>${esc(i.adresa)}</span></span>
          ${state.me ? `<span class="dist">${fmtDist(i.dist)}</span>` : ''}
        </button>
      </li>`).join('');
    $('#empty').hidden = state.visible.length > 0;
    $('#empty').textContent = t.empty;
    const r = state.routes[state.trasa];
    $('#trailInfo').innerHTML = state.trasa === 'vsetky'
      ? t.count(state.visible.length, state.items.length)
      : `<span class="trail-card"><i class="bar bg-${state.trasa}"></i><span class="trail-txt">
           <strong>${t.trail} ${esc(t.trasy[state.trasa])}</strong>
           <span>${r ? `${fmtKm(DLZKA[state.trasa][0])} · ${DLZKA[state.trasa][1]} ${t.walk} · ` : ''}${t.stops(state.visible.length)}</span>
         </span>
         ${state.tour ? '' : `<button type="button" class="btn-tour" id="btnTour">▶ ${t.startTour}</button>`}</span>`;
    const bt = $('#btnTour');
    if (bt) bt.addEventListener('click', () => startTour(state.trasa));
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
      line.bindTooltip(routeTip(f.properties), { sticky: true, className: 'route-tip' });
      line.on('click', (e) => { L.DomEvent.stopPropagation(e); if (!state.tour) setTrasa(k); });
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
    if (state.tour) { const n = state.tour.stops.findIndex((s) => s.id === li.dataset.id); if (n >= 0) { goStop(n); return; } }
    select(li.dataset.id, { pan: true, zoom: 17 });
  });

  document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => { if (state.tour) endTour(); setTrasa(c.dataset.trasa); }));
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
    $('#btnList span').textContent = o ? T().map : T().list;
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
    const u = new URL(location.href); u.hash = encodeURIComponent(id); history.replaceState(null, '', u);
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
    const t = T();
    // v prehliadke ide "predchádzajúca/ďalšia" podľa poradia zastávok
    const seq = state.tour ? state.tour.stops : state.visible;
    const idx = seq.findIndex((v) => v.id === i.id);
    const prev = seq[idx - 1], next = seq[idx + 1];
    const nav = `https://www.google.com/maps/dir/?api=1&destination=${i.lat},${i.lon}&travelmode=walking`;
    const imgs = i.obrazky || [];
    const nazov = L10(i, 'nazov');
    $('#detailBody').innerHTML = `
      ${imgs.length ? `<div class="gallery ${imgs.length > 1 ? 'many' : ''}">${imgs.map((o, n) =>
        `<button type="button" data-n="${n}" aria-label="${t.zoomImg}"><img src="${esc(o.src)}" alt="${esc(nazov)}"></button>`).join('')}</div>` : ''}
      <div class="detail-head">
        <span class="detail-label bg-${i.trasa}">${esc(i.cislo)} · ${esc(t.trasy[i.trasa])}</span>
        ${state.tour && idx >= 0 ? `<span class="tour-pos">${t.tourStop(idx + 1, seq.length)}</span>` : ''}
        <h2>${esc(nazov)}</h2>
        <p class="addr">${esc(i.adresa)} · ${esc(t.typy[i.typ] || '')}</p>
      </div>
      <div class="body">
        <p>${esc(L10(i, 'popis'))}</p>
        ${i.presnost === 'priblizna' ? `<p class="note">${t.approxNote} ${esc(L10(i, 'poznamka') || '')}</p>` : ''}
        ${i.odkazy?.length ? `<ul class="links">${i.odkazy.map((o) => `<li><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(L10(o, 'nazov'))}</a></li>`).join('')}</ul>` : ''}
        <div class="actions">
          <a class="btn primary" href="${nav}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l7 19-7-4-7 4z" fill="currentColor"/></svg>${t.navigate}</a>
          <button class="btn" type="button" id="btnShare">${t.share}</button>
        </div>
      </div>
      <div class="nav-row">
        <button type="button" data-go="${prev ? esc(prev.id) : ''}" ${prev ? '' : 'disabled'}>${t.prev}</button>
        <button type="button" data-go="${next ? esc(next.id) : ''}" ${next ? '' : 'disabled'}>${t.next}</button>
      </div>`;
    const d = $('#detail');
    d.hidden = false;
    d.querySelector('.detail-scroll').scrollTop = 0;
    document.body.classList.add('has-detail');
    $('#detailClose').setAttribute('aria-label', t.close);

    d.querySelectorAll('.gallery button').forEach((b) => b.addEventListener('click', () => openLightbox(imgs[+b.dataset.n], nazov)));
    d.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      if (!b.dataset.go) return;
      if (state.tour) goStop(state.tour.stops.findIndex((s) => s.id === b.dataset.go));
      else select(b.dataset.go, { pan: true });
    }));
    $('#btnShare').addEventListener('click', async () => {
      const url = location.href;
      try {
        if (navigator.share) await navigator.share({ title: nazov + ' – Kde TO je?', url });
        else { await navigator.clipboard.writeText(url); $('#btnShare').textContent = t.copied; }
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
    const u = new URL(location.href); u.hash = ''; history.replaceState(null, '', u.pathname + u.search);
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
    lb.querySelector('p').textContent = L10(o, 'popis') || '';
    lb.hidden = false;
  }
  $('#lightbox').addEventListener('click', () => { $('#lightbox').hidden = true; });

  // ---------- sprievodca po trase ----------
  function startTour(k) {
    if (state.trasa !== k) setTrasa(k);
    if (isMobile()) toggleList(false);
    // zastávky v poradí trasy (podľa čísla, ako na tlačenej mape)
    const stops = state.items.filter((i) => i.trasa === k);
    state.tour = { trasa: k, stops, idx: 0, arrived: {} };
    document.body.classList.add('in-tour');
    render();
    if (!state.me) startSomTu({ fit: false });
    goStop(0);
  }
  function endTour() {
    state.tour = null;
    document.body.classList.remove('in-tour');
    $('#tour').hidden = true;
    render();
    if (state.me) updateNearest();
  }
  function goStop(n) {
    const tr = state.tour; if (!tr || n < 0 || n >= tr.stops.length) return;
    tr.idx = n;
    renderTour();
    select(tr.stops[n].id, { pan: true, zoom: 17 });
  }
  function renderTour() {
    const tr = state.tour; if (!tr) return;
    const t = T();
    const s = tr.stops[tr.idx];
    const last = tr.idx === tr.stops.length - 1;
    let sub = t.tourStop(tr.idx + 1, tr.stops.length);
    if (state.me && s.dist != null) sub += ' · ' + (s.dist < 30 ? `<b>${t.tourHere}</b>` : `${fmtDist(s.dist)} ${t.tourTo}`);
    const nav = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=walking`;
    $('#tour').innerHTML = `
      <i class="bar bg-${tr.trasa}"></i>
      <button type="button" class="tour-arrow" id="tourPrev" ${tr.idx === 0 ? 'disabled' : ''} aria-label="${t.prev}">‹</button>
      <button type="button" class="tour-main" id="tourOpen" title="${t.open}">
        <span class="tour-sub">${sub}</span>
        <strong>${esc(s.cislo)} · ${esc(L10(s, 'nazov'))}</strong>
      </button>
      <a class="tour-nav" href="${nav}" target="_blank" rel="noopener" title="${t.navigate}" aria-label="${t.navigate}">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l7 19-7-4-7 4z" fill="currentColor"/></svg></a>
      ${last
        ? `<button type="button" class="tour-arrow done" id="tourEnd" title="${t.endTour}">✓</button>`
        : `<button type="button" class="tour-arrow next" id="tourNext" aria-label="${t.next}">›</button>`}
      <button type="button" class="tour-x" id="tourX" aria-label="${t.endTour}" title="${t.endTour}">×</button>`;
    $('#tour').hidden = false;
    $('#tourPrev').addEventListener('click', () => goStop(tr.idx - 1));
    $('#tourOpen').addEventListener('click', () => goStop(tr.idx));
    $('#tourX').addEventListener('click', endTour);
    const nx = $('#tourNext'); if (nx) nx.addEventListener('click', () => goStop(tr.idx + 1));
    const en = $('#tourEnd'); if (en) en.addEventListener('click', () => { alert(t.tourDone); endTour(); });
  }

  // ---------- režim "Som tu" ----------
  const meLayer = L.layerGroup();
  let meDot = null, meAcc = null, firstFix = true, fitOnFix = true, nearest = null;
  const btnLoc = $('#btnLocate');

  function startSomTu({ fit = true } = {}) {
    if (!('geolocation' in navigator)) { alert(T().geoNo); return; }
    firstFix = true; fitOnFix = fit;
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
    render(); renderTour();
  }
  btnLoc.addEventListener('click', () => (state.me ? stopSomTu() : startSomTu()));
  $('#nearestOff').addEventListener('click', stopSomTu);
  $('#nearestOpen').addEventListener('click', () => nearest && select(nearest.id, { pan: true, zoom: 17 }));

  function updateNearest() {
    if (state.tour) { $('#nearest').hidden = true; return; }
    const pool = state.visible.length ? state.visible : state.items;
    nearest = pool.reduce((a, b) => (b.dist < a.dist ? b : a), pool[0]);
    if (nearest) {
      $('#nearestName').textContent = L10(nearest, 'nazov');
      $('#nearestDist').textContent = `${fmtDist(nearest.dist)} · ${fmtWalk(nearest.dist)}`;
      $('#nearest').hidden = false;
    }
  }

  map.on('locationfound', (e) => {
    btnLoc.classList.remove('loading');
    state.me = e.latlng;
    if (!meDot) {
      meAcc = L.circle(e.latlng, { radius: e.accuracy, className: 'me-acc', interactive: false }).addTo(meLayer);
      meDot = L.marker(e.latlng, { icon: L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), interactive: false, zIndexOffset: 2000 }).addTo(meLayer);
    } else { meDot.setLatLng(e.latlng); meAcc.setLatLng(e.latlng).setRadius(e.accuracy); }

    state.items.forEach((i) => { i.dist = e.latlng.distanceTo([i.lat, i.lon]); });
    updateNearest();
    render();
    renderTour();
    if (firstFix) {
      firstFix = false;
      if (fitOnFix) {
        // ak je používateľ ďaleko od Topoľčian, ukážeme len jeho polohu
        if (nearest && nearest.dist < 20000) map.fitBounds(L.latLngBounds([e.latlng, [nearest.lat, nearest.lon]]), { padding: [80, 80], maxZoom: 17 });
        else map.setView(e.latlng, 15);
      }
    }
  });
  map.on('locationerror', (e) => {
    stopSomTu();
    alert(e.code === 1 ? T().geoDenied : T().geoFail);
  });

  // ---------- offline / PWA ----------
  const updOnline = () => { $('#offlineBadge').hidden = navigator.onLine; };
  window.addEventListener('online', updOnline); window.addEventListener('offline', updOnline); updOnline();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW', e)));
    // po nasadení novej verzie sa stránka raz sama obnoví, aby nezostala stará z cache
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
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

  applyLang();
})();
