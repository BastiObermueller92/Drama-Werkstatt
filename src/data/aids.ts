// Schreibhilfen aus den Kursunterlagen (Kriterienbogen, Gliederungsvorschlag, Leitfaden mit Formulierungshilfen)

export const outline: { title: string; items?: string[] }[] = [
  { title: "1 Einleitung mit Hinführung", items: ["Aufhänger (aktueller Bezug, zeitgeschichtlicher Hintergrund, Biografisches)", "Überleitungssatz zur Thematik der Szene", "Basissatz: Autor, Titel, Gattung, Erscheinungsjahr, Kernaussage", "Wegweiser: Aufgabenstellung aufgreifen"] },
  { title: "2.1 Einbettung des Ausschnitts in den Dramenkontext" },
  { title: "2.2 Aufbau und Inhalt: Wer sagt was?", items: ["Zusammenfassung des Dialogverlaufs in Sprechakten", "Gelingt Kommunikation? Steigerung, Wendepunkt, Höhepunkt, Abbruch?", "Sinnabschnitte mit Versangaben"] },
  { title: "2.3 Deutungshypothese(n)" },
  { title: "2.4 Analyse und Interpretation des Dialogverlaufs", items: ["Wer sagt was zu wem (Figuren, Beziehungen, Redeanteile)?", "Auf welche Weise (Regieanweisungen)?", "Mit welchem Ziel (Gesprächsstrategie, Taktik, Ziel)?"] },
  { title: "2.5 Analyse und Interpretation der sprachlichen Gestaltung", items: ["Wortwahl, Satzbau, rhetorische Mittel, Bildhaftigkeit, Motive"] },
  { title: "2.6 Interpretatorisches Fazit", items: ["Funktion der Szene und ihres Ausgangs für den weiteren Verlauf des Dramas"] },
  { title: "3 Teil b): Vergleich", items: ["Überleitungssatz mit Themenstellung", "Inhalt des Vergleichswerks in 2–3 Sätzen", "Systematische Ausarbeitung der Vergleichskriterien", "Gemeinsamkeiten und Unterschiede geordnet", "Kurzes, aussagekräftiges Fazit", "Schluss: Einleitungsgedanke, aktueller Bezug oder Akzent"] }
];

export const rules: string[] = [
  "Inhaltsangabe nur im Präsens bzw. Perfekt, ohne Zitate und ohne Deutung.",
  "Im Hauptteil nach dem Dreischritt These – Erläuterung – Beleg vorgehen.",
  "Kurze, treffende Zitate mit Anführungszeichen und Versangabe passend in den Satz einbauen.",
  "Beobachtungen mit Fachbegriffen benennen und ausführlich deuten, sodass der Leser den Dramentext nicht braucht.",
  "Formale und inhaltliche Beobachtungen aufeinander beziehen, keine bloße Aufzählung.",
  "Keine persönlich wertende Stellungnahme im Hauptteil, keine Umgangssprache.",
  "Hintergrundwissen nur einbringen, wenn es für die Deutung wichtig ist."
];

export const phrases: { title: string; items: string[] }[] = [
  { title: "Art des Gesprächs", items: ["Es handelt sich bei diesem Gespräch um ein Streitgespräch / ein argumentatives Gespräch / …", "Konkreter Anlass für den Dialog ist …", "Die Gesprächssituation ist durch folgende Umstände gekennzeichnet: …", "Dem Dialog vorausgegangen ist …"] },
  { title: "Gesprächsverlauf", items: ["Der Szenenabschnitt lässt sich in … Abschnitte gliedern.", "Gleich die erste Äußerung des … macht die Grundstimmung deutlich: …", "Der Dialog lässt eine Entwicklung erkennen, da …", "Der Wendepunkt des Gesprächs ist …", "Das Resultat des Dialogs ist der Entschluss / die Erkenntnis, dass …"] },
  { title: "Gesprächsziele und Beziehung", items: ["Mit dem Gespräch will er überzeugen / überreden / erreichen, dass …", "Sein Gesprächsverhalten ist durch seine Absicht … bestimmt.", "Dominiert / gesteuert wird das Gespräch von …", "Die Redeanteile sind ungleich zugunsten von … verteilt.", "Es handelt sich um ein symmetrisches / komplementäres Beziehungsverhältnis.", "Die Beziehung zeichnet sich durch gegenseitige Offenheit / strategisches Taktieren aus.", "Die Beziehung der Gesprächspartner bleibt konstant / ändert sich."] },
  { title: "Sprache", items: ["Der Satzbau ist vorwiegend hypotaktisch / parataktisch.", "Die zweifache Wiederholung sowie das Ausrufezeichen zeigen, dass …", "Zur Betonung seiner Aussageabsicht benutzt er folgende Stilmittel: …", "Auffällig ist die Verwendung von …, durch die bewirkt wird, dass …"] },
  { title: "Schluss", items: ["Zusammenfassend lässt sich sagen, dass …", "Die besondere Bedeutung dieser Szene liegt darin, dass …"] }
];
