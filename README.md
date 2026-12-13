# Dramenwerkstatt – Die Familie Selicke

Digitaler Lernpfad für die Interpretation einer Dramenszene (Deutsch, Jahrgangsstufe 13), im Aufbau und Stil der Lyrikwerkstatt.

- **Lernpfad:** 7 Kapitel (Einleitung und Einbettung, Aufbau und Gesprächsverlauf, Deutungshypothese, Figuren und Kommunikation, Sprache und Gestaltung, Interpretation schreiben, Teil b) Vergleich), je 6 Stationen: Einführung, Wissen, Gemeinsam, Üben, Challenge, Transfer.
- **Niveaustufen:** Stufe 1 Erkennen, Stufe 2 Analysieren, Stufe 3 Formulieren. Offene Aufgaben mit Kriteriencheck, Musterlösung und zuschaltbaren Formulierungshilfen.
- **Szene, Kartei, Schreibhilfen** als Nachschlagebereiche.

Inhalte: `src/data/chapters.ts` (Kapitel, Karten, Aufgaben), `src/data/scene.json` (Szenentext, ein Eintrag pro Zeile), `src/data/aids.ts` (Gliederung, Regeln, Formulierungshilfen).

## Entwicklung

```
npm install
npm run dev      # lokale Vorschau
npm run build    # statischer Build nach dist/
```

Jeder Push auf `main` baut die Seite und veröffentlicht sie über GitHub Pages (Einstellungen → Pages → Source: GitHub Actions). Der Fortschritt wird nur lokal im Browser gespeichert.
