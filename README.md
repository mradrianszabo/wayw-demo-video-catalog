# WAYW videós demó

A csomag az aktuális WAYW publikus torrentkatalógus-formátumát használja. Három címet és öt videót tartalmazó katalógust állít elő. A tartalmi licencek, szerzők és források a generált `credits.txt` fájlban szerepelnek.

| Cím | Kiadás | Hang |
|---|---|---|
| Tears of Steel | Blender Foundation, 720p | angol |
| Morevna | 3. és 4. epizód | angol, illetve orosz |
| SideWays, Roving Web Series | 1. és 2. epizód | angol, illetve francia |

A torrentfájlok darabhash-ei az eredeti videófájlokból készültek. Mindegyik tartalmaz HTTPS webseedet az eredeti forráshoz. A letöltés az eredeti kiszolgáló és hálózat elérhetőségétől függ. A csomagban maguk a videófájlok nem szerepelnek.

## Telepítés

A Portálok oldalon válaszd a WAYW katalógust, és add meg a [manifest URL-jét](https://raw.githubusercontent.com/mradrianszabo/wayw-demo-video-catalog/main/manifest.json).

## Tükrözés másik tárhelyre

A repository mappájában futtasd a parancsot Node.js 20 vagy újabb verzióval. A példában szereplő címet cseréld a saját statikus tárhelyed publikus HTTPS mappájára.

```powershell
node .\build-catalog.mjs https://static.example.org/wayw-demo/ .\publish
```

A `publish` egy új kimeneti mappa. Töltsd fel a teljes tartalmát a megadott mappába. A szerver szolgálja ki a `manifest.json`, `snapshot-r1.jsonl.gz`, `credits.txt` és `torrents/` fájlokat, a gzip snapshot változatlan bájtjaival. A torrentútvonalak és a kreditoldal a megadott HTTPS címre mutatnak, ezért költözéskor új csomagot kell generálni. A Portálok oldalon WAYW katalógusként add hozzá a parancs által kiírt manifest URL-t.

A demó első kiadása r1. A telepített r1 snapshotját ne írd felül eltérő tartalommal. Ha a későbbi kiadás megváltozik, használj új revíziót vagy külön, új katalógusazonosságot az elkülönített próbához.

## Mire terjed ki

Az import a torrentkatalógus regisztrációját és rekordjait tölti be. A kezdőlapi megjelenés külön függ a futó WAYW kategória- és metaadat-feloldásától. A katalógus nem ír felül profilpreferenciákat és nem állítja, hogy a videókhoz magyar hangsáv tartozik.

Az Aggregator importpróbája betöltötte mindhárom címet és öt kiadást, majd változatlan újraimportnál megtartotta az r1 revíziót. A libtorrent mind az öt torrent első és utolsó darabját letöltötte és ellenőrizte a webseedről. A teljes WAYW-lejátszás és a kezdőlapi megjelenés a céltelepítésen még ellenőrizendő.

A `build-torrents.py` csak akkor kell, ha az eredeti fájlokból újra elő szeretnéd állítani a torrentfájlokat. A szokásos csomagoláshoz elég a mellékelt torrentfájlok, a `titles.json`, az `assets.json` és a Node-parancs. Az újraépítéshez szükséges az `ffprobe` és a Python `libtorrent`.
