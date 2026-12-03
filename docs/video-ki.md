# Video-KI: Kling, Veo, Runway (Bewertung, Stand 03.12.2026)

Nichts davon ist eingebunden oder bezahlt. Diese Seite ist die Entscheidungsgrundlage für Bahar.

## Preise (offizielle API-Preisseiten, abgerufen 03.12.2026)

| Modell | Preis pro Sekunde Video | 5-s-Clip | Quelle |
|---|---|---|---|
| Runway Gen-4 Turbo | 0,05 USD | 0,25 USD | docs.dev.runwayml.com/guides/pricing |
| Runway Gen-4.5 | 0,12 USD | 0,60 USD | dito |
| Veo 3.1 Fast (über Runway, ohne Ton) | 0,10 USD | 0,50 USD | dito |
| Veo 3.1 (über Runway, ohne Ton) | 0,20 USD | 1,00 USD | dito |
| Kling 3.0, 1080p, ohne Ton | 0,112 USD | 0,56 USD | kling.ai/document-api/pricing (ohne Datum) |
| Kling 3.0 Turbo, 1080p, mit Ton | 0,14 USD | 0,70 USD | dito |

Ein Reel mit zwei bis drei KI-Einstellungen à 5 s kostet also rund **0,50 bis 3 USD**. Für brauchbare Ergebnisse
braucht man erfahrungsgemäß mehrere Versuche pro Einstellung; realistisch sind **2 bis 8 USD pro Reel**.
Alle drei Anbieter verlangen ein Konto mit Guthaben (kein dauerhaftes Gratis-Kontingent per API).

## Eignung für Pacific Learn Bridge

| Einsatz | Erlaubt? | Begründung |
|---|---|---|
| Schüler, Lehrer, Unterricht, Campus | **nein** | Wäre eine erfundene Darstellung echter Orte und Menschen. Verstößt gegen die Brand-Guidelines und gegen Bahars Vorgabe. |
| Konkrete Orte (Boracay-Strand, Cebu City) | **nein** | Zuschauer halten es für echtes Material. |
| Abstrakte Übergänge, Texturen, Wolken, Lichtstimmung | möglich | Kein Wahrheitsanspruch. Muss trotzdem als KI gekennzeichnet werden (Meta-Label „KI-Info“). |
| Animiertes Foto (Bild → Video) eines echten Schulfotos | heikel | Bewegung wird erfunden (Gesichter, Gesten). Nur Landschaften ohne Personen, gekennzeichnet. |

## Empfehlung

**Jetzt nicht einbinden.** Mit den Drive-Ordnern von CIA, Boracay Coco und CG gibt es über 60 echte Clips
(Drohne, Gimbal, iPhone hochkant) plus 19 lizenzfreie Pexels-Clips. Das ist besser als jede KI-Einstellung,
weil die Glaubwürdigkeit echter Aufnahmen genau der Hebel ist, den das Feed-Audit zeigt (echte Menschen
1.581 / 858 / 735 Aufrufe gegenüber 58 bis 385 bei Grafik-Posts).

Falls später gewünscht: Runway Gen-4 Turbo ist das günstigste Modell für abstrakte Übergänge (0,05 USD/s).
Der Video-Produzent würde solche Einstellungen im Katalog als `quelle_typ: "ki"` führen; die Qualitätskontrolle
blockiert KI-Material mit Personen oder konkreten Orten und verlangt das KI-Label beim Posten.
