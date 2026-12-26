# seite. – Notizen-Workspace

Ein ruhiger, lokal gespeicherter Workspace für Notizen, Aufgaben und den Kalender.
Die App startet immer mit der ausgeklappten, abgerundeten Leiste auf der rechten Seite.

![Startansicht von seite. mit rechter Seitenleiste](docs/preview.png)

## Die rechte Seitenleiste

- Schwebende, dunkelgrüne Bar mit **34 px abgerundeten Ecken** und 20 px Abstand zum Rand.
- Ganz oben: der **„<“-Button** zum Einklappen.
- Darunter genau vier Bereiche – jeweils mit Icon und immer sichtbarer Beschriftung:
  **Heute**, **Kalender**, **Notizen**, **Aufgaben**.
- Der aktive Bereich hebt sich mit einer hellen, cremefarbenen Fläche ab.
- Nach dem Einklappen erscheint rechts oben ein runder Button zum erneuten Ausklappen.
  Beim nächsten Öffnen der App ist die Leiste wieder ausgeklappt.
- Auf kleinen Bildschirmen wird die Leiste zum Drawer mit abgedunkeltem Hintergrund
  und schließt sich nach der Auswahl eines Bereichs.

<p>
  <img src="docs/preview-collapsed.png" width="760" alt="Eingeklappte Seitenleiste mit Ausklapp-Button">
  <img src="docs/preview-mobile.png" width="190" alt="Mobile Ansicht mit der Seitenleiste als Drawer">
</p>

## Die vier Bereiche

**Heute** – Schnellnotiz mit `Strg + Enter`, zuletzt bearbeitete Notizen, Tagesdatum und die
Aufgaben, die heute im Fokus stehen.

**Kalender** – Monatsansicht mit Monatswechsel, „Heute“-Sprung, Tagesauswahl und Markierungen
für Notizen und Aufgaben. Das Tagespanel zeigt die Einträge des ausgewählten Tages.

**Notizen** – durchsuchbare Liste, Editor mit automatischer Speicherung, neue Notizen und
Löschen mit Bestätigung.

**Aufgaben** – neue Aufgaben mit optionalem Fälligkeitsdatum, Abhaken, Filter
Alle/Offen/Erledigt, Fortschritt und Löschen. Fällige Aufgaben erscheinen auch auf „Heute“
und im Kalender.

Es gibt bewusst keine weiteren Menüpunkte oder Funktionen.

## Technik

- React 19 + TypeScript
- Vite 8
- Lucide Icons
- Selbst gehostete Variable Fonts: Newsreader und Manrope (Fontsource)
- Reines CSS mit Design-Tokens, responsiv für Desktop, Tablet und Smartphone
- Keine Backend-Abhängigkeit, keine Tracker, keine externen Requests zur Laufzeit

## Lokal starten

Voraussetzung: Node.js 22.12 oder neuer und pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Danach läuft die App unter [http://127.0.0.1:5173](http://127.0.0.1:5173).

```bash
pnpm build      # Typprüfung + Produktions-Build in dist/
pnpm preview    # Produktions-Build lokal anzeigen
pnpm typecheck  # nur TypeScript prüfen
pnpm check:ui   # Browser- und Interaktionstests (Dev-Server muss laufen)
```

Für `pnpm check:ui` wird ein installierter Edge oder Chrome benötigt; alternativ kann
`BROWSER_PATH` auf eine Chromium-basierte Browser-EXE zeigen.

## Speicherung

Alle Inhalte bleiben in diesem Browser auf diesem Gerät. Gespeichert wird in
`localStorage` unter `seite.notes.v1` und `seite.tasks.v1`. Beim ersten Start werden
Beispielnotizen und -aufgaben relativ zum aktuellen Datum angelegt.
