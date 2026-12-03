# Einrichtung Schritt für Schritt

Du brauchst einmalig ca. 30 bis 45 Minuten, am besten am Computer. Wichtig: **Schlüssel nie in einen Chat, eine E-Mail oder eine Datei kopieren**, nur in die GitHub-Secrets (Schritt 6).

Du sammelst unterwegs 4 Dinge:

| Name | Was es ist |
|---|---|
| `ANTHROPIC_API_KEY` | Schlüssel für die Text-KI (Schritt 1) |
| `META_TOKEN` | Dauerhafter Zugriffsschlüssel deiner Facebook-Seite (Schritt 5) |
| `FB_PAGE_ID` | Nummer deiner Facebook-Seite (Schritt 5) |
| `IG_USER_ID` | Nummer deines Instagram-Kontos (Schritt 5) |

---

## Schritt 0: GitHub-Repo auf privat stellen (1 Minute)

Repo öffnen → **Settings** → ganz unten **Danger Zone** → **Change visibility** → **Make private**.

## Schritt 1: Anthropic-Schlüssel für die Texte (5 Minuten)

1. Öffne [platform.claude.com](https://platform.claude.com) und melde dich an oder registriere dich.
2. Unter **Billing** ein Guthaben aufladen (5 $ reichen für ca. 1 bis 2 Monate).
3. Unter **API Keys** → **Create Key**, Name z. B. `plb-bot`. Den Schlüssel kopieren und gleich in Schritt 6 als Secret speichern (er wird nur einmal angezeigt).

## Schritt 2: Instagram als Business-Konto mit deiner Facebook-Seite verbinden (5 Minuten)

1. Instagram-App → Profil → ☰ → **Kontoart und Tools** → **Zu professionellem Konto wechseln** → **Unternehmen**.
2. Facebook-Seite von Pacific Learn Bridge öffnen → **Einstellungen** → **Verknüpfte Konten** → **Instagram** → verbinden.
   (Falls du noch keine Facebook-Seite hast: auf Facebook → **Seiten** → **Neue Seite erstellen**.)

## Schritt 3: Meta-Entwickler-App anlegen (10 Minuten)

1. Öffne [developers.facebook.com](https://developers.facebook.com) → oben rechts **Los geht's / Get started** mit deinem Facebook-Konto (das die Seite verwaltet).
2. **Meine Apps** → **App erstellen**.
   - Name: `PLB Social Bot`, deine E-Mail.
   - Anwendungsfall: **Alles auf deiner Seite verwalten** und **Nachrichten und Inhalte auf Instagram verwalten** (bzw. „Sonstiges“ → App-Typ **Business**, wenn diese Auswahl angezeigt wird).
   - Unternehmensportfolio: dein Business-Konto auswählen oder „Später“.
3. In der App links **App-Einstellungen** → **Allgemein**:
   - **Datenschutzrichtlinie-URL:** `https://pacificlearnbridge.com/de/privacy`
   - **Kategorie:** Bildung · App-Symbol: dein Logo · **Speichern**.
4. Oben die App von **Entwicklung** auf **Live** schalten. Wichtig: Im Entwicklungsmodus wären Facebook-Posts nur für dich sichtbar.

## Schritt 4: Zugriffsschlüssel erzeugen (10 Minuten)

1. Öffne den [Graph API Explorer](https://developers.facebook.com/tools/explorer).
2. Rechts bei **Meta App** deine App `PLB Social Bot` wählen. Bei **Benutzer oder Seite**: **Benutzer-Token**.
3. Bei **Berechtigungen** diese hinzufügen:
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`
4. **Generate Access Token** → im Fenster deine Facebook-Seite **und** dein Instagram-Konto auswählen → alles erlauben.
5. Den angezeigten Token kopieren und im [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken) einfügen → **Debuggen** → unten **Zugriffsschlüssel verlängern** → den neuen, langen Token kopieren.

## Schritt 5: Dauerhaften Seiten-Schlüssel und IDs holen (5 Minuten)

1. Zurück im Graph API Explorer: oben im Feld **Access Token** den verlängerten Token aus Schritt 4 einfügen.
2. In die Adresszeile `me/accounts` eintragen → **Absenden**.
   In der Antwort steht deine Seite mit:
   - `access_token` → das ist dein **META_TOKEN** (läuft nicht ab)
   - `id` → das ist deine **FB_PAGE_ID**
3. In die Adresszeile `DEINE_FB_PAGE_ID?fields=instagram_business_account` eintragen (die Nummer von eben einsetzen) → **Absenden**.
   - Die `id` unter `instagram_business_account` ist deine **IG_USER_ID**.

Prüfen (optional): Im [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken) den META_TOKEN einfügen. Bei „Läuft ab“ sollte **Nie** stehen.

## Schritt 6: Alles in GitHub speichern (3 Minuten)

Repo `plb-social-bot` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Vier Secrets anlegen (Name genau so schreiben):

- `ANTHROPIC_API_KEY`
- `META_TOKEN`
- `FB_PAGE_ID`
- `IG_USER_ID`

Dann noch: **Settings** → **Actions** → **General** → ganz unten **Workflow permissions** → **Read and write permissions** → **Save**.

## Schritt 7: Testen (5 Minuten)

1. Reiter **Actions** → links **Posts erstellen** → **Run workflow** → bei *Datum* das heutige Datum eintragen (z. B. `2026-12-05`), bei *Format* `bild` → **Run workflow**. Nach ca. 5 bis 10 Minuten gibt es im Reiter **Issues** ein neues Issue „Freigabe Posts …“ mit Vorschau, Profilraster und Bewertung der Qualitätskontrolle.
2. Gefällt dir der Post: im Issue rechts bei **Labels** das Label **freigegeben** setzen. Er erscheint dann zur geplanten Uhrzeit.
3. Sofort testen: **Actions** → **Posts veröffentlichen** → **Run workflow** → bei *sofort* z. B. `2026-12-05/1200` eintragen.

## Im Alltag: nur freigeben

Jeden Abend kommt ein Freigabe-Issue. Label **freigegeben** = wird gepostet, Issue schließen = wird nicht gepostet.
Posts, die die Qualitätskontrolle nicht bestanden haben, stehen mit Begründung im Issue und werden nie gepostet.
Wenn du irgendwann ohne Freigabe posten lassen willst, setze in `config.json` `"freigabe_noetig": false`. Das ist bewusst
deine Entscheidung und sollte erst passieren, wenn die Posts über einige Wochen durchgehend gut waren.

## Wenn etwas nicht klappt

- **„Secret … fehlt“**: Name in Schritt 6 genau prüfen.
- **„(#10) Application does not have permission“ oder „(#200)“**: Schritt 4 nochmal machen, alle Berechtigungen anhaken und beim Erlauben Seite **und** Instagram-Konto auswählen. App muss **Live** sein.
- **„Invalid OAuth access token“**: META_TOKEN ist abgelaufen oder falsch. Schritt 4 und 5 wiederholen.
- Sonst: Fehlertext aus **Actions** (roter Lauf → Schritt „Veröffentlichen“) an Claude schicken. Bitte nie einen Schlüssel mitschicken.
