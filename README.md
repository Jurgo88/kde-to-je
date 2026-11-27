# Kde TO je? – online mapa pamiatok Topoľčian

Interaktívna mapa historických pamiatok mesta Topoľčany, postavená podľa tlačenej mapy
*Kde TO je? – Historické pamiatky mesta Topoľčany* (2019).

- mapa OpenStreetMap (Leaflet), 18 bodov na 3 prechádzkových trasách (Centrum, Krušovská, Stummerova)
- po kliknutí na bod sa otvorí karta s popisom, ilustráciou, tlačidlom **Navigovať** (Google Maps) a **Zdieľať**
- vyhľadávanie (aj bez diakritiky), filter podľa trasy a typu pamiatky, užitočné miesta (stanice, kino, galéria…)
- tri prechádzkové trasy nakreslené po uliciach (dĺžka a čas podľa tlačenej mapy)
- režim **Som tu**: ukáže moju polohu, najbližšiu pamiatku a zoradí zoznam podľa vzdialenosti
- dá sa **nainštalovať ako aplikácia** (PWA) a funguje **offline** (texty, obrázky a už prezreté časti mapy)
- **sprievodca po trase**: zastávka po zastávke, vzdialenosť k ďalšej zastávke a navigácia
- **slovenčina / angličtina** (prepínač SK/EN, odkaz s `?lang=en`)
- **QR kódy na tlač** (`qr.html`): kartička pre každú pamiatku, 6 na stranu A4
- funguje na mobile aj počítači, odkaz priamo na pamiatku, napr. `…/#bilikova-vila`

Je to čisto statická stránka, bez buildu a bez závislostí (Leaflet je priamo v `vendor/`).

## Spustenie lokálne

Stránka načítava dáta cez `fetch`, preto ju treba otvoriť cez webový server, nie dvojklikom:

```bash
python3 -m http.server 8000
# potom otvorte http://localhost:8000
```

## Úprava obsahu

Všetky pamiatky sú v súbore [`data/pamiatky.geojson`](data/pamiatky.geojson). Každá má:

| pole | význam |
|---|---|
| `cislo` | číslo zastávky z tlačenej mapy (01–13) |
| `nazov`, `adresa`, `popis` | texty na karte |
| `trasa` | `centrum` / `krusovska` / `stummerova` (určuje farbu) |
| `typ` | `sakralna` / `vila` / `budova` / `cintorin` / `muzeum` |
| `presnost` | `presna` alebo `priblizna` – približné body majú na mape šrafovaný štítok a znak ≈ |
| `poznamka` | voliteľná poznámka (napr. prečo je poloha približná) |
| `obrazky` | zoznam obrázkov `{ "src": "img/…", "popis": "…" }` – viac obrázkov = galéria |
| `odkazy` | zoznam odkazov `{ "nazov": "…", "url": "…" }` |
| `nazov_en`, `popis_en`, `poznamka_en` | anglické texty (ak chýbajú, zobrazí sa slovenský) |

Súradnice sa dajú pohodlne opraviť ťahaním bodov na [geojson.io](https://geojson.io)
(Open → súbor `pamiatky.geojson`, posunúť bod, Save → GeoJSON).

Užitočné miesta (stanice, kino…) sú v `data/miesta.geojson`.

Trasy sú v `data/trasy.geojson` (čiary vypočítané pešou navigáciou nad OpenStreetMap
cez routing.openstreetmap.de; dĺžka a čas v `properties` sú prevzaté z tlačenej mapy).

### Offline režim / PWA

`sw.js` uloží pri prvej návšteve celú stránku, dáta a obrázky. Mapové dlaždice sa ukladajú
priebežne, keď si ich niekto prezrie (najviac 1500), takže offline funguje mapa v miestach,
ktoré už používateľ videl. **Po každej zmene súborov zvýšte `VERSION` v `sw.js`** a ak pribudne
nový súbor, pridajte ho do zoznamu `PRECACHE`.

### Body s približnou polohou (treba overiť)

Súradnice som bral z OpenStreetMap podľa adresy / súpisného čísla. Tieto body sú len odhad:

- **Fara** (Nám. M. R. Štefánika [61])
- **Finkova vila** (Hollého [5])
- **ZŠ Hollého** (bod je v areáli školy)
- **Starý mestský cintorín – kaplnka** (presné miesto v areáli)
- **Kaplnka Stummerovej nemocnice** (Pavlova [17])
- **Železničná stanica** (užitočné miesta)

### Obrázky

Momentálne sú použité perokresby budov vyrezané z tlačenej mapy (`img/`). Fotky stačí pridať
do priečinka `img/` a doplniť do poľa `obrazky` danej pamiatky.

## Nasadenie

**GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
**Netlify:** pripojiť repozitár, build command nechať prázdny, publish directory `.`.

## Autori obsahu

Tlačená mapa: Peter Zigo (grafika), Dominika Bačiková (text), Lucia Holienčinová (editor), 2019.
Mapové podklady © prispievatelia OpenStreetMap.
