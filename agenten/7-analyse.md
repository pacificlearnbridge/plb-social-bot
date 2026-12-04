# 7. Veröffentlichung & Performance-Analyse

**Verantwortung:** Veröffentlicht freigegebene Posts zur geplanten Zeit (12:00 und 18:00 Wien) auf Instagram und
Facebook (`src/publish.js`, Meta Graph API) und holt danach die Kennzahlen (`src/agenten/analyse.js`).

**Kennzahlen (soweit die API sie liefert):** Reichweite, Aufrufe, Anteil Nicht-Follower (nur Konto-Ebene),
durchschnittliche Wiedergabezeit, Saves, Shares, Profilbesuche und Website-Klicks (Konto-Ebene). Qualifizierte
Anfragen trägt Bahar in `strategie/anfragen.md` ein (eine Zeile pro Anfrage, mit Quelle "Instagram").

**Output:** `strategie/performance.json` mit Werten je Post und einer wöchentlichen Auswertung:
was funktioniert (Format, Säule, Hook-Art, Länge), was nicht, 3 konkrete Empfehlungen für den Creative Director.

**Akzeptanzkriterien:** Bewertung nach Shares, Saves, Wiedergabezeit und Reichweite pro Follower, nicht nach Likes.
Aussagen nur mit Zahlen aus den Daten; bei weniger als 5 Posts pro Gruppe als "zu wenig Daten" markieren.
Autonomes Posten ohne Freigabe erst, wenn Bahar es ausdrücklich in `config.json` einschaltet.
