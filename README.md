# WAYW demófilmek

A csomag az aktuális WAYW publikus torrentkatalógus-formátumát használja. Az r2 kiadásban három rövidfilm van. A licencek, szerzők és források a generált `credits.txt` fájlban szerepelnek.

| Cím | Kiadás | Hang | TMDB |
|---|---|---|---|
| Tears of Steel | Blender Foundation, 720p | angol | [133701](https://www.themoviedb.org/movie/133701-tears-of-steel) |
| Sintel | Blender Foundation, 2K sztereó | angol | [45745](https://www.themoviedb.org/movie/45745-sintel) |
| Big Buck Bunny | Blender Foundation, 720p | szöveg nélküli | [10378](https://www.themoviedb.org/movie/10378-big-buck-bunny) |

A torrentfájlok darabhash-ei az eredeti videófájlokból készültek. Mindegyik tartalmaz HTTPS webseedet az eredeti forráshoz. A letöltés az eredeti kiszolgáló és hálózat elérhetőségétől függ. A csomagban maguk a videófájlok nem szerepelnek.

## Telepítés

A Portálok oldalon válaszd a WAYW katalógust, és add meg a [manifest URL-jét](https://raw.githubusercontent.com/mradrianszabo/wayw-demo-video-catalog/main/manifest.json).

## Tükrözés másik tárhelyre

A repository mappájában futtasd a parancsot Node.js 20 vagy újabb verzióval. A példában szereplő címet cseréld a saját statikus tárhelyed publikus HTTPS mappájára.

```powershell
node .\build-catalog.mjs https://static.example.org/wayw-demo/ .\publish
```

A `publish` egy új kimeneti mappa. Töltsd fel a teljes tartalmát a megadott mappába. A szerver szolgálja ki a `manifest.json`, `snapshot-r2.jsonl.gz`, `credits.txt` és `torrents/` fájlokat, a gzip snapshot változatlan bájtjaival. A torrentútvonalak és a kreditoldal a megadott HTTPS címre mutatnak, ezért költözéskor új csomagot kell generálni. A Portálok oldalon WAYW katalógusként add hozzá a parancs által kiírt manifest URL-t.

A már telepített r1 a szokásos katalógusfrissítéskor átveszi az r2 teljes snapshotját. A korábbi snapshot és torrentek továbbra is elérhetők a repositoryban. Ha a későbbi kiadás megváltozik, használj új revíziót vagy külön katalógusazonosságot az elkülönített próbához.

## Mire terjed ki

Az import a torrentkatalógus regisztrációját és rekordjait tölti be. A kezdőlapi megjelenés külön függ a futó WAYW kategória- és metaadat-feloldásától. A katalógus nem ír felül profilpreferenciákat és nem állítja, hogy a videókhoz magyar hangsáv tartozik.

A TMDB-azonosítók a `titles.json` fájlban és a kreditoldalon szerepelnek. A külön demófilmslider és a gyári kategóriaépítés beállítása a WAYW alkalmazás oldalán külön változtatás.

A `build-torrents.py` csak akkor kell, ha az eredeti fájlokból újra elő szeretnéd állítani a torrentfájlokat. A szokásos csomagoláshoz elég a mellékelt torrentfájlok, a `titles.json`, az `assets.json` és a Node-parancs. Az újraépítéshez szükséges az `ffprobe` és a Python `libtorrent`.
