# World Rail Atlas

English · [简体中文](README.zh-CN.md)　｜　[Open the atlas](https://samar1tan.github.io/World-Rail-Atlas/) · [Browse 40 railway guides](https://samar1tan.github.io/World-Rail-Atlas/network.html#books)

[![World Rail Atlas with railway networks, land, water and terrain on six continents](docs/atlas-en.png)](https://samar1tan.github.io/World-Rail-Atlas/)

Explore six continents by rail, from a world map down to a single station. Follow a train across several operators, compare two stopping patterns or move the timeline to see how a line grew.

[Tokyo's Ginza Line](https://samar1tan.github.io/World-Rail-Atlas/japan.html#r=2&p=13&line=410) | [The Ganzhou rail hub](https://samar1tan.github.io/World-Rail-Atlas/#hub=ganzhou)
:--:|:--:
![Ginza Line between Shibuya and Asakusa](docs/ginza-en.png) | ![Six rail corridors serving the wider Ganzhou area](docs/ganzhou-en.png)

[China Railway guide](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN) | [From East China to Jiangxi](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&g=江西)
:--:|:--:
![China Railway by line type, railway bureau or region](docs/china-en.png) | ![Station shortcuts and railway lines in Jiangxi](docs/jiangxi-en.png)

The site follows your browser language. Choose **EN** or **中** in the header to switch between English and Simplified Chinese. Select **Browser default** to reset. The current map link stays intact. Some place names, operator names and primary sources retain their original spelling. English station labels may be transliterations.

Try searching for `Ganzhou West`, `Ganzhouxi` or `赣州西` in the China guide. The station has two lines in this collection. **Nearby lines** also shows connections at other stations within 45 km.

## Try these journeys

- Switch between [urban rail in Nanchang](https://samar1tan.github.io/World-Rail-Atlas/#city=nanchang) and [13 lines serving eight nearby stations](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&u=20&v=l). In 201 cities, a shortcut connects the urban rail map with a regional railway guide. A station nearby may require a separate journey.
- Start on the [China Railway map](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN), select East China, then Jiangxi. At [Ganzhou West](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&s=4224), switch between the two lines serving the station and the [nearby network](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&s=4224&near=1). Nearby stations are not necessarily connected.
- Follow three openings around Ganzhou in [1996](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&era=1996), [2019](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&era=2019) and [2021](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&era=2021). The timeline highlights today's corresponding route for each event. The [Changsha–Ganzhou project](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&era=plan) appears separately.

- [Shibuya to Asakusa](https://samar1tan.github.io/World-Rail-Atlas/japan.html#view=routes&from=3445&to=3162). Open the Ginza Line and switch between today's 19 stops and the original four. The station named Ginza came later.
- [Ganzhou West to Shenzhen North](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&view=times&from=4224&to=3088&trains=178-1612). Both trains are direct. G269 runs non-stop on this section, while G2723 makes three intermediate calls and takes 28 minutes longer in this sample.
- Compare stations served by [SBB and BLS](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CH&v=b&x=SBB&y=BLS) or explore the [Nanchang and Guangzhou railway bureaus](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=CN&v=b&x=南昌&y=广州).
- Explore [railway history in Laos](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=LA&v=h) or [historical passenger, freight and network statistics for Germany](https://samar1tan.github.io/World-Rail-Atlas/network.html#c=DE&v=h).

The connections view links up to five line segments using station IDs in one guide. It ignores walking transfers, direction and schedules. The direct trains view looks for an ordered pair of stops in a single train record and respects boarding and alighting restrictions when provided.

## Coverage

The world map includes 1,540 representative journeys, 90,111 railway station records and 236 urban networks. The guides use additional, overlapping sources. Treat the counts as records in each collection.

| Collection | Countries and regions |
| --- | --- |
| 20 extensive networks | China, Japan, United States, Russia, India, Canada, Germany, South Africa, Australia, Brazil, France, Italy, Mexico, Ukraine, Poland, Argentina, Iran, Kazakhstan, Spain, United Kingdom |
| 20 railfan selections | Switzerland, South Korea, Austria, Hong Kong (China), Taiwan (China), Laos, Vietnam, Thailand, Malaysia, Indonesia, Netherlands, Norway, Sweden, Belgium, Finland, Czechia, Hungary, Romania, Türkiye, New Zealand |

[Published route lengths](https://en.wikipedia.org/wiki/List_of_countries_by_rail_transport_network_size) informed the first collection. Reporting years and definitions vary, so the order carries no ranking.

- Japan includes 596 passenger line records, 12 reconstructed through services and 9,046 station groups. Explore JR, private railways, subways and trams by region and operator.
- The China Railway guide includes 759 source line records, seven additional corridors and three explicitly labelled train samples. It has 5,054 station and junction records, including six name redirects. All 3,227 stations in the 11,569 train records have a line or stopping pattern. The source version is dated 24 November 2026.
- Seventeen guides provide timetable samples for China, the United States, Canada, India, Germany, France, Spain, Poland, Australia, Malaysia, Finland, Italy, New Zealand, Czechia, Austria, the Netherlands and Norway. Scope varies. Examples include Victoria in Australia, Trenord services in Lombardy and suburban trains around Auckland. Each guide identifies its source and date.

In the geographic China guide, 5,217 sections across 588 records use simplified reference alignments. Timetable paths cover at least part of 8,844 train records, including all consecutive stops for 7,527. Dashes indicate gaps in the evidence. Dotted station rings indicate estimated intermediate positions. The other guides generally connect recorded stops. The [downloads page](https://samar1tan.github.io/World-Rail-Atlas/data-world.html) describes the data and licenses.

Check with operators before travelling. The atlas has no live service alerts, ticket inventory or complete operating calendar. Line geometry is simplified and project status reflects the cited sources.

## Editions and local use

[GitHub Pages](https://github.com/samar1tan/World-Rail-Atlas/tree/gh-pages) serves the geographic edition with a globe, terrain, coastlines and historical views of Japan. The `main` branch ships a lighter schematic edition for static hosting and EdgeOne. Both editions use the same guide and timetable records. Diagram spacing has no geographic scale.

To serve the schematic edition from `main`, use a local static server and a browser with ES modules and DecompressionStream.

```sh
python3 -m http.server 8080 --directory dist --bind 127.0.0.1
```

Open port 8080 in your browser. For the geographic edition, check out `gh-pages` separately and serve its root directory. The geographic edition includes the original modules alongside generated page bundles. Serve each `.bin` file as an opaque byte stream so the browser can decompress it once.

Run `npm test` on `main` with Node.js 18 or later. No dependency install is required. The suite checks the world index, rail geometry, stop ordering, same-train journeys, cross-midnight times, source files and regression cases for Ganzhou and the Ginza Line. [EdgeOne settings](edgeone.json) define the static output and response headers.

| Files on `main` | Purpose |
| --- | --- |
| [World atlas](dist/world/main.js) and [map](dist/world/map.js) | Navigation, route playback and map gestures |
| [Guides](dist/world/notebook.js) and [catalog](dist/world/catalog.js) | Stations, lines, operators, timetables and search |
| [Connections](dist/world/connections.js) and [links](dist/world/links.js) | Station matching, route graphs and train comparisons |
| [History](dist/world/milestones.js) | Dated entries and sources |
| [Japan](dist/japan.html) | Regional exploration, operators, through services and plans |
| [Language](dist/world/language.js), [interface](dist/world/english.js) and [names](dist/world/english-names.js) | Browser preference, translated labels and search aliases |
| [Timetable packer](scripts/split-timetable.mjs) | Split the China Railway archive into a network index and minute differences |
| [Tests](tests/) | Data and interaction logic checks |

The China Railway map and station search can open before the timetable arrives. A station board, a specific train or a time comparison loads the remaining minutes. If you replace `dist/world/cr.bin`, run `node scripts/split-timetable.mjs` and `npm test`. The tests reconstruct every call, including overnight journeys, and check the result against the full archive.

## Privacy and contributions

Search runs in your browser. Bookmarks and your language preference are stored locally. The app includes no tracking, advertising, account system or geolocation request. The geographic edition's optional street layer is off by default and requests map tiles for the visible area when enabled. Hosting providers may keep access logs.

Corrections are welcome. Include a station or line, the effective date and a public source. Leave personal itineraries, tickets, private screenshots and account details out of public issues.

## Licensing and sources

Original program code is available under the [MIT License](LICENSE). Data, fonts, artwork and third-party components retain their respective terms. AI tools assisted development and generated the landscape illustrations. This independent atlas has no affiliation with railway operators or data publishers.

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived rail database is distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), including the downloadable data files.
- [World Train Map](https://worldtrainmap.com/dataset/) provides train facts under CC BY 4.0 and tracks under ODbL 1.0. See the [source notice](dist/world/trains-license.txt).
- English labels for Japanese stations use [Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) (CC0), local name variants and transliteration. Where possible we matched both name and position. For example, the two 木幡 stations in Uji are [Kowata on Keihan](https://www.keihan.co.jp/traffic/station/313/living.html) and [Kohata on JR West](https://eki.jr-odekake.net/top?id=0621611).
- Japan's [MLIT N02 2025](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html) and [Chinese Railway GTFS by wensimehrp](https://github.com/wensimehrp/chinese-railway-gtfs) are used under CC BY 4.0. Changes include classification, translation, matching, merging and redrawing.
- Historical graphics in the geographic edition derived from [MLIT N05](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N05-2025.html) are for [non-commercial use](https://nlftp.mlit.go.jp/ksj/other/agreement_02.html). The original N05 database is excluded.
- The [data catalog](https://samar1tan.github.io/World-Rail-Atlas/data-world.html) lists timetable providers, dates, modifications and applicable terms including CC BY 4.0, CC0 and NLOD. See also [Indian data](dist/assets/indian-railway-license.txt), [Polish timetable credits](dist/assets/polish-rail-credits.txt) and [fonts and icons](dist/assets/licenses.txt).
