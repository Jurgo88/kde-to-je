# Kde TO je? – online mapa pamiatok Topoľčian

Interaktívna mapa historických pamiatok mesta Topoľčany, postavená podľa tlačenej mapy
*Kde TO je? – Historické pamiatky mesta Topoľčany* (2019).

- mapa OpenStreetMap (Leaflet), 18 bodov na 3 prechádzkových trasách (Centrum, Krušovská, Stummerova)
- po kliknutí na bod sa otvorí karta s popisom, ilustráciou, tlačidlom **Navigovať** (Google Maps) a **Zdieľať**
- vyhľadávanie (aj bez diakritiky), filter podľa trasy a typu pamiatky, užitočné miesta (stanice, kino, galéria…)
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

Súradnice sa dajú pohodlne opraviť ťahaním bodov na [geojson.io](https://geojson.io)
(Open → súbor `pamiatky.geojson`, posunúť bod, Save → GeoJSON).

Užitočné miesta (stanice, kino…) sú v `data/miesta.geojson`.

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
