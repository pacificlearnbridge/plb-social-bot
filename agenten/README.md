# Die Agentur im Bot

Sieben spezialisierte Agenten arbeiten jeden Abend nacheinander (GitHub Actions, Workflow "Posts erstellen").
Jeder Agent bekommt `brand-guidelines.md` und seine eigene Rollenbeschreibung aus diesem Ordner als Auftrag.
Code: `src/agenten/`, Ablauf: `src/pipeline.js`.

```
Trend-Recherche ─┐
Performance ─────┼─> Creative Director ─> Content-Stratege & Texter ─> Grafik / Video ─> Qualitätskontrolle
Content-Historie ┘        (Brief)              (Texte, Szenen)          (Rendering)        │  < 90 oder Blocker:
                                                                                        │  Revision (max. 2x)
                                                                                        v
                                               Vorschau mit Profilraster ─> Freigabe durch Bahar ─> Veröffentlichung
```

| # | Agent | Datei | Code | Modellaufruf |
|---|---|---|---|---|
| 1 | Creative Director | `1-creative-director.md` | `creative_director.js` | ja, 1 pro Tag |
| 2 | Trend-Recherche | `2-trend-recherche.md` | `trends.js` | ja, mit Websuche, 1 pro Tag |
| 3 | Content-Stratege & Texter | `3-texter.md` | `texter.js` | ja, 1 pro Post (+ Revisionen) |
| 4 | Grafikdesigner | `4-grafik.md` | `src/design/` | nein (deterministisches Layoutsystem) |
| 5 | Video-Produzent & Motion Designer | `5-video.md` | `src/video/`, `tools/ton.py` | nein |
| 6 | Qualitätskontrolle (unabhängig) | `6-qualitaet.md` | `qualitaet.js` | ja, sieht nur das fertige Rendering |
| 7 | Veröffentlichung & Analyse | `7-analyse.md` | `src/publish.js`, `analyse.js` | ja, 1 pro Woche |

Kosten: rund 8 bis 12 Modellaufrufe pro Tag mit Claude Opus 5.5 (geschätzt 0,30 bis 0,80 USD pro Tag, abhängig von
Revisionen und Bildgröße). Alles andere läuft kostenlos auf GitHub Actions.
