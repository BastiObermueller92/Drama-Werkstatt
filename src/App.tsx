import { useEffect, useMemo, useState } from "react";
import { chapters, context, type Chapter, type KnowledgeCard, type Task } from "./data/chapters";
import { outline, phrases, rules } from "./data/aids";
import scene from "./data/scene.json";

type View = "path" | "scene" | "cards" | "aids";
const stepNames = ["Einführung", "Wissen", "Gemeinsam", "Üben", "Challenge", "Transfer"] as const;
const levelLabel = { 1: "Stufe 1", 2: "Stufe 2", 3: "Stufe 3" } as const;

// ───────── Fortschritt (lokal im Browser)
const KEY = "dramenwerkstatt-progress-v1";
type Progress = Record<string, true>;
const readProgress = (): Progress => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } };
const saveProgress = (p: Progress) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* Speicher nicht verfügbar */ } };
function useProgress() {
  const [progress, setProgress] = useState<Progress>(readProgress);
  useEffect(() => { saveProgress(progress); }, [progress]);
  const mark = (id: string) => setProgress(p => (p[id] ? p : { ...p, [id]: true }));
  const reset = () => setProgress({});
  return { progress, mark, reset };
}
const stepKey = (chapter: number, step: number) => `${chapter}-${step}`;

// ───────── Mischen der Antwortoptionen (pro Sitzung stabil)
const sessionSeed = (() => { try { let s = sessionStorage.getItem("dw-seed"); if (!s) { s = String(Math.floor(Math.random() * 1e9)); sessionStorage.setItem("dw-seed", s); } return Number(s); } catch { return Math.floor(Math.random() * 1e9); } })();
function shuffle<T>(items: readonly T[], salt: string): T[] {
  let state = sessionSeed || 1;
  for (const c of salt) state = Math.imul(state ^ c.charCodeAt(0), 16777619) >>> 0;
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; const j = (state >>> 0) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// ───────── Stationen: Aufgaben werden nach Niveau verteilt, damit der Schwierigkeitsgrad
// von Station zu Station steigt: Gemeinsam (Stufe 1) → Üben (1–2) → Challenge (2–3) → Transfer (3).
// Innerhalb einer Station bleibt die Reihenfolge der Datei erhalten (erst gemeinsame, dann Übungsaufgaben).
export type Track = "basis" | "experte";
export function stations(c: Chapter, track: Track = "basis") {
  const fit = (t: Task) => !t.track || t.track === track;
  const pool = [...c.guided, ...c.practice, ...c.challenge].filter(fit);
  const l1 = pool.filter(t => t.level === 1), l2 = pool.filter(t => t.level === 2), l3 = pool.filter(t => t.level === 3);
  const together = l1.slice(0, 5);
  const l2Practice = Math.min(l2.length, Math.max(Math.ceil(l2.length / 2), 2));
  return { together, practice: [...l1.slice(5), ...l2.slice(0, l2Practice)], challenge: [...l2.slice(l2Practice), ...l3], transfer: c.transfer.filter(fit) };
}

// ───────── Szenentext
function Excerpt({ from, to }: { from: number; to: number }) {
  return <div className="dw-excerpt" aria-label={`Szenenausschnitt V. ${from}–${to}`}>
    {scene.slice(from - 1, to).map((line, i) => { const n = from + i; return <div className="dw-line" key={n}><span className="dw-ln">{n % 5 === 0 || n === from ? n : ""}</span><span>{line}</span></div>; })}
  </div>;
}

// ───────── Aufgaben
function TaskView({ task, aids, onDone, last, position, total }: { task: Task; aids?: string[]; onDone: () => void; last: boolean; position: number; total: number }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [sorted, setSorted] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [criteria, setCriteria] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [showAids, setShowAids] = useState(false);
  const [showExcerpt, setShowExcerpt] = useState(true);
  const options = useMemo(() => shuffle(task.options ?? [], task.id), [task]);
  const correctIds = task.correct ?? [];
  const isFree = task.kind === "free", isSort = task.kind === "sorting", isShort = task.kind === "short", isVerse = task.kind === "verse";
  const ready = isFree || isShort || isVerse ? text.trim().length > 0 : isSort ? Object.keys(sorted).length === (task.options?.length ?? 0) : selected.length >= 1;
  const norm = (x: string) => x.toLowerCase().replace(/[^a-zäöüß ]/g, "").replace(/\s+/g, " ").trim();
  const verseNo = parseInt(text, 10);
  const correct = isShort ? (task.accepted ?? []).some(a => norm(text) === norm(a) || norm(text).split(" ").includes(norm(a)))
    : isVerse ? !!task.range && verseNo >= task.range[0] && verseNo <= task.range[1]
    : isSort ? (task.options ?? []).every(x => sorted[x.id] === task.assignments?.[x.id]) : !isFree && correctIds.length === selected.length && correctIds.every(id => selected.includes(id));
  const toggle = (id: string) => setSelected(old => task.kind === "multi" ? (old.includes(id) ? old.filter(x => x !== id) : [...old, id]) : [id]);

  return <article className="archive-card lyrik-task dw-task">
    <p className="lyrik-card-label">Aufgabe {position} von {total} · {levelLabel[task.level]} · {task.operation}</p>
    {task.verses && <div className="dw-excerpt-wrap">
      <button className="dw-link" onClick={() => setShowExcerpt(v => !v)}>{showExcerpt ? "Textstelle ausblenden" : `Textstelle V. ${task.verses[0]}–${task.verses[1]} einblenden`}</button>
      {showExcerpt && <Excerpt from={task.verses[0]} to={task.verses[1]} />}
    </div>}
    <h3>{task.prompt}</h3>
    {task.hint && <p className="dw-hint">Tipp: {task.hint}</p>}
    {task.kind === "multi" && <p className="lyrik-instruction">Mehrere Antworten können richtig sein. {selected.length} gewählt.</p>}
    {isShort && <label className="lyrik-free">Fachbegriff<input className="dw-input" disabled={checked} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && text.trim()) setChecked(true); }} /></label>}
    {isVerse && <label className="lyrik-free">Vers<input className="dw-input dw-input--short" type="number" min={1} max={74} disabled={checked} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && text.trim()) setChecked(true); }} /></label>}

    {isFree && <>
      <label className="lyrik-free">Dein Text<textarea rows={8} value={text} onChange={e => setText(e.target.value)} /></label>
      {aids && aids.length > 0 && <div className="dw-help">
        <button className="dw-link" onClick={() => setShowAids(v => !v)}>{showAids ? "Formulierungshilfen ausblenden" : "Formulierungshilfen einblenden"}</button>
        {showAids && <ul>{aids.map(a => <li key={a}>{a}</li>)}</ul>}
      </div>}
      {checked && <div className="lyrik-solution">
        <h4>Kriteriencheck: Was erfüllt dein Text?</h4>
        {task.criteria?.map(c => <label key={c}><input type="checkbox" checked={criteria.includes(c)} onChange={e => setCriteria(old => e.target.checked ? [...old, c] : old.filter(x => x !== c))} />{c}</label>)}
        <p><b>Mögliche Lösung:</b> {task.sample}</p>
        <p className="dw-muted">Auch andere textnahe Lösungen sind möglich.</p>
      </div>}
    </>}

    {isSort && <div className="dw-sorting">
      {options.map(opt => <label key={opt.id} className={checked ? (sorted[opt.id] === task.assignments?.[opt.id] ? "is-correct" : "is-wrong") : ""}>
        <span>{opt.label}</span>
        <select disabled={checked} value={sorted[opt.id] ?? ""} onChange={e => setSorted(old => ({ ...old, [opt.id]: e.target.value }))}>
          <option value="" disabled>Zuordnen …</option>
          {task.groups?.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        {checked && sorted[opt.id] !== task.assignments?.[opt.id] && <small>Richtig: {task.assignments?.[opt.id]}</small>}
      </label>)}
    </div>}

    {(task.kind === "choice" || task.kind === "multi") && <div className="lyrik-options">
      {options.map(opt => <button key={opt.id} disabled={checked} aria-pressed={selected.includes(opt.id)} onClick={() => toggle(opt.id)}
        className={checked ? (correctIds.includes(opt.id) ? "is-correct" : selected.includes(opt.id) ? "is-wrong" : "") : selected.includes(opt.id) ? "is-selected" : ""}>{opt.label}</button>)}
    </div>}

    {checked && <div className={`lyrik-feedback ${isFree || correct ? "is-correct" : "is-wrong"}`} role="status">
      <b>{isFree ? "Vergleiche deinen Text mit den Kriterien." : correct ? "✓ Richtig." : "Noch nicht ganz."}</b>
      {isShort && !correct && <p>Mögliche Fachbegriffe: {task.accepted?.slice(0, 3).join(", ")}</p>}
      {isVerse && !correct && task.range && <p>Gesucht war V. {task.range[0] === task.range[1] ? task.range[0] : `${task.range[0]} f.`}</p>}
      <p>{task.feedback}</p>
    </div>}

    <div className="dw-actions">
      {!checked
        ? <button className="archive-button archive-button--primary" disabled={!ready} onClick={() => setChecked(true)}>{isFree ? "Kriterien anzeigen" : "Antwort prüfen"}</button>
        : <button className="archive-button archive-button--primary" onClick={onDone}>{last ? "Station abschließen" : "Nächste Aufgabe"}</button>}
    </div>
  </article>;
}

function TaskSequence({ tasks, aids, onComplete, purpose }: { tasks: Task[]; aids?: string[]; onComplete: () => void; purpose: string }) {
  const [index, setIndex] = useState(0);
  const task = tasks[index];
  if (!task) return <article className="archive-card lyrik-lesson"><h3>Station abgeschlossen ✓</h3><p>Weiter geht es mit der nächsten Station.</p></article>;
  return <>
    <p className="lyrik-purpose">{purpose}</p>
    <TaskView key={task.id} task={task} aids={aids} position={index + 1} total={tasks.length} last={index === tasks.length - 1}
      onDone={() => { if (index === tasks.length - 1) onComplete(); setIndex(i => i + 1); }} />
  </>;
}

// ───────── Wissenskarten
function Flashcard({ card }: { card: KnowledgeCard }) {
  const [back, setBack] = useState(false);
  return <article className="archive-card dw-flashcard">
    <p className="lyrik-card-label">Begriff</p>
    <h3>{card.term}</h3>
    {!back ? <><p>Was bedeutet dieser Begriff?</p><button className="archive-button archive-button--secondary" onClick={() => setBack(true)}>Umdrehen</button></>
      : <>
        <p><b>Kurz erklärt:</b> {card.definition}</p>
        <p><b>So erkennst du es:</b> {card.recognition}</p>
        <p><b>Beispiel:</b> {card.example}</p>
        <p><b>Achtung:</b> {card.pitfall}</p>
        <p><b>Beim Analysieren:</b> {card.analysisHint}</p>
        <button className="archive-button archive-button--secondary" onClick={() => setBack(false)}>Zurück</button>
      </>}
  </article>;
}

// ───────── Kapitel
function ChapterView({ chapter, progress, mark, onBack }: { chapter: Chapter; progress: Record<string, true>; mark: (id: string) => void; onBack: () => void }) {
  const n = chapter.number;
  const done = (s: number) => !!progress[stepKey(n, s)];
  const unlocked = (s: number) => s === 0 || done(s - 1);
  const trackKey = `dw-track-${n}`;
  const [chosen, setChosen] = useState<Track | null>(() => { try { return localStorage.getItem(trackKey) as Track | null; } catch { return null; } });
  const track: Track = chosen ?? "basis";
  const setTrack = (t: Track) => { setChosen(t); try { localStorage.setItem(trackKey, t); } catch { /* ohne Speicher */ } };
  const st = stations(chapter, track);
  const aids = track === "experte" ? undefined : chapter.writingAids;
  const trackPicker = <div className="dw-tracks" role="group" aria-label="Lernweg wählen">
    <b>{chosen ? "Dein Weg:" : "Wähle deinen Weg:"}</b>
    <button className={chosen === "basis" ? "is-active" : ""} aria-pressed={chosen === "basis"} onClick={() => setTrack("basis")}><strong>Basis-Weg</strong><small>kleinschrittig, mit Zwischenschritten und Formulierungshilfen</small></button>
    <button className={chosen === "experte" ? "is-active" : ""} aria-pressed={chosen === "experte"} onClick={() => setTrack("experte")}><strong>Experten-Weg</strong><small>weniger Hilfen, offenere und umfangreichere Aufgaben</small></button>
  </div>;
  const firstOpen = [0, 1, 2, 3, 4, 5].find(s => !done(s)) ?? 0;
  const [step, setStep] = useState(firstOpen);
  const go = (s: number) => { setStep(s); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const finish = (s: number) => { mark(stepKey(n, s)); };

  return <section>
    <button className="archive-button archive-button--secondary" onClick={onBack}>← Dein Lernpfad</button>
    <header className="lyrik-chapter-heading">
      <div><span>Kapitel {n} von {chapters.length}</span><h2>{chapter.title}</h2><p>{chapter.question}</p></div>
      <div className="lyrik-goals"><b>Das lernst du hier</b>{chapter.goals.map(g => <span key={g}>✓ {g}</span>)}</div>
    </header>
    {step !== 0 && trackPicker}
    <nav className="lyrik-lesson-steps" aria-label="Stationen">
      {stepNames.map((name, i) => <button key={name} className={i === step ? "is-active" : ""} disabled={!unlocked(i)} onClick={() => go(i)}>{done(i) ? "✓" : i === step ? "●" : "○"} {name}</button>)}
    </nav>

    {step === 0 && <article className="archive-card lyrik-lesson">
      {trackPicker}
      {!chosen && <p className="dw-hint">Wähle zuerst, ob du dieses Kapitel im Basis-Weg oder im Experten-Weg bearbeiten möchtest. Du kannst den Weg später wechseln.</p>}
      <h3>{chapter.question}</h3>
      <Excerpt from={chapter.intro.verses[0]} to={chapter.intro.verses[1]} />
      <p className="dw-impulse">{chapter.intro.impulse}</p>
      <label className="lyrik-free">Deine Notizen (werden nicht gespeichert)<textarea rows={4} /></label>
      <button className="archive-button archive-button--primary" disabled={!chosen} onClick={() => { finish(0); go(1); }}>Weiter zum Wissen</button>
    </article>}

    {step === 1 && <>
      <div className="dw-card-grid">{chapter.cards.map(c => <Flashcard key={c.id} card={c} />)}</div>
      <div className="dw-actions"><button className="archive-button archive-button--primary" onClick={() => { finish(1); go(2); }}>Weiter zur gemeinsamen Analyse</button></div>
    </>}

    {step === 2 && <TaskSequence key={`g-${track}`} tasks={st.together} aids={aids} purpose="Gemeinsam · Stufe 1: Schritt für Schritt an der Szene beobachten und erkennen." onComplete={() => { finish(2); go(3); }} />}
    {step === 3 && <TaskSequence key={`p-${track}`} tasks={st.practice} aids={aids} purpose="Üben · Stufe 1–2: einzelne Werkzeuge sicher anwenden und erste Zusammenhänge analysieren." onComplete={() => { finish(3); go(4); }} />}
    {step === 4 && <TaskSequence key={`c-${track}`} tasks={st.challenge} aids={aids} purpose="Challenge · Stufe 2–3: Beobachtungen gewichten, verknüpfen und selbst formulieren." onComplete={() => { finish(4); go(5); }} />}
    {step === 5 && (done(5)
      ? <article className="archive-card lyrik-lesson"><h3>Kapitel abgeschlossen ✓</h3><p>Du kannst jede Station erneut öffnen und wiederholen.</p><button className="archive-button archive-button--primary" onClick={onBack}>Zurück zum Lernpfad</button></article>
      : <TaskSequence key={`t-${track}`} tasks={st.transfer} aids={aids} purpose="Transfer · Stufe 3: das Gelernte selbstständig in einem eigenen Text anwenden." onComplete={() => finish(5)} />)}
  </section>;
}

function ResetButton({ onReset }: { onReset: () => void }) {
  const [ask, setAsk] = useState(false);
  return <div className="dw-reset">{!ask
    ? <button className="archive-button archive-button--secondary" onClick={() => setAsk(true)}>Fortschritt zurücksetzen</button>
    : <div className="dw-actions"><span>Wirklich den gesamten Fortschritt löschen?</span>
      <button className="archive-button archive-button--primary" onClick={() => { onReset(); setAsk(false); }}>Ja, zurücksetzen</button>
      <button className="archive-button archive-button--secondary" onClick={() => setAsk(false)}>Abbrechen</button></div>}</div>;
}

// ───────── App
export function App() {
  const { progress, mark, reset } = useProgress();
  const [view, setView] = useState<View>("path");
  const [chapterNo, setChapterNo] = useState<number>();
  const [query, setQuery] = useState("");
  const chapter = chapters.find(c => c.number === chapterNo);
  const allCards = chapters.flatMap(c => c.cards.map(card => ({ card, chapter: c })));
  const doneSteps = (n: number) => stepNames.filter((_, i) => progress[stepKey(n, i)]).length;

  return <main className="archive-shell"><div className="archive-shell__content">
    <div className="lyrik-workshop">
      <header className="lyrik-hero">
        <p className="archive-kicker">Digitale Lernwerkstatt · Deutsch 13</p>
        <h1>Dramenwerkstatt</h1>
        <p>Arno Holz / Johannes Schlaf: Die Familie Selicke</p>
      </header>
      <nav className="lyrik-main-nav">
        {([["path", "Lernpfad"], ["scene", "Szene"], ["cards", "Kartei"], ["aids", "Schreibhilfen"]] as const).map(([k, l]) =>
          <button key={k} className={view === k ? "is-active" : ""} onClick={() => { setView(k); setChapterNo(undefined); }}>{l}</button>)}
      </nav>

      {view === "path" && (chapter
        ? <ChapterView key={chapter.number} chapter={chapter} progress={progress} mark={mark} onBack={() => setChapterNo(undefined)} />
        : <section>
          <h2>Dein Lernpfad</h2>
          <p>Sieben Kapitel führen dich Schritt für Schritt durch die Interpretation der Szene aus dem 1. Aufzug: von der Einleitung bis zum Vergleich in Teil b). In jedem Kapitel steigt das Niveau von Erkennen über Analysieren bis zum eigenen Formulieren.</p>
          <article className="archive-card dw-assignment">
            <p className="lyrik-card-label">Aufgabenstellung</p>
            <p><b>a)</b> Interpretieren Sie die vorliegende Szene aus dem Drama „Die Familie Selicke“ von Arno Holz und Johannes Schlaf. Arbeiten Sie dabei vor allem die Strategien und Ziele Wendts heraus. (80 %)</p>
            <p><b>b)</b> Zeigen Sie ausgehend von Ihren Ergebnissen vergleichend auf, welche Konsequenzen es für eine andere literarische Figur hat, eine zentrale Entscheidung zu treffen. (20 %)</p>
          </article>
          <div className="lyrik-chapter-list dw-chapter-list">
            {chapters.map((c, i) => { const d = doneSteps(c.number); return <button key={c.number} className={i === 0 ? "is-active" : ""} onClick={() => setChapterNo(c.number)}>
              <span>Kapitel {c.number}</span><strong>{c.title}</strong><small>{c.question}</small>
              <b>{d === 6 ? "✓ Kapitel abgeschlossen" : `${d} von 6 Stationen · ${d ? "Fortsetzen" : "Starten"}`}</b>
            </button>; })}
          </div>
          <ResetButton onReset={reset} />
        </section>)}

      {view === "scene" && <section>
        <h2>Die Szene (1. Aufzug)</h2>
        <article className="archive-card dw-context">
          <p className="lyrik-card-label">Textgrundlage</p>
          <p>Der alkoholsüchtige Buchhalter Selicke lebt in ärmlichen Verhältnissen mit seiner Frau und seinen vier Kindern in Berlin. Der zur Untermiete wohnende Theologiestudent Wendt liebt die 22-jährige Tochter Toni. Nach bestandenem Examen will er sie heiraten und auf seine Landpfarrei mitnehmen. Aus ihrem Tagebuch weiß er, dass Toni seine Liebe erwidert und sich ein besseres Leben ersehnt. Toni äußert jedoch Bedenken, weil ihre Familie sie braucht.</p>
        </article>
        <article className="archive-card"><Excerpt from={1} to={scene.length} />
          <p className="dw-muted">Quelle: Arno Holz / Johannes Schlaf: Die Familie Selicke, 1. Aufzug. In: Neue Gleise (1892), S. 258–261. Gesperrt gedruckte Wörter (z. B. „k a n n s t“) werden betont gesprochen. „Katechismusgott“: Gottesvorstellung entsprechend der offiziellen christlichen Lehre.</p>
        </article>
        <article className="archive-card dw-context">
          <p className="lyrik-card-label">Hintergrundwissen zum Drama</p>
          <p>{context.plot}</p>
          <p><b>Epoche:</b> {context.epoch}</p>
        </article>
      </section>}

      {view === "cards" && <section>
        <h2>Kartei</h2>
        <input className="dw-search" aria-label="Begriff suchen" placeholder="Begriff suchen …" value={query} onChange={e => setQuery(e.target.value)} />
        {chapters.map(c => { const cards = allCards.filter(x => x.chapter === c && (x.card.term + x.card.definition).toLowerCase().includes(query.toLowerCase())); return cards.length ? <div key={c.number}>
          <h3 className="dw-group">Kapitel {c.number}: {c.title}</h3>
          <div className="dw-card-grid">{cards.map(x => <Flashcard key={x.card.id} card={x.card} />)}</div>
        </div> : null; })}
      </section>}

      {view === "aids" && <section>
        <h2>Schreibhilfen</h2>
        <div className="dw-aids">
          <article className="archive-card"><h3>Gliederung einer Drameninterpretation</h3>
            <ol className="dw-outline">{outline.map(o => <li key={o.title}><b>{o.title}</b>{o.items && <ul>{o.items.map(i => <li key={i}>{i}</li>)}</ul>}</li>)}</ol>
          </article>
          <article className="archive-card"><h3>Wichtige Regeln</h3><ul>{rules.map(r => <li key={r}>{r}</li>)}</ul></article>
          {phrases.map(p => <article className="archive-card" key={p.title}><h3>Formulierungshilfen: {p.title}</h3><ul>{p.items.map(i => <li key={i}>{i}</li>)}</ul></article>)}
        </div>
      </section>}
    </div>
  </div></main>;
}
