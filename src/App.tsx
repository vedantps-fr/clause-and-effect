import { useCallback, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import {
  ArrowRight,
  CircleAlert,
  FileText,
  LockKeyhole,
  MessageSquareText,
  ScanText,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Header, { BrandMark } from "./components/Header";
import Review from "./pages/Review";
import { analyzeLease } from "./lib/analyze";
import { extractTextFromFile, formatFileSize } from "./lib/extract";
import { SAMPLE_LEASE } from "./lib/sample";
import type { LeaseAnalysis } from "./lib/types";

type BusyState = "idle" | "file" | "analyze";

interface ReviewResult {
  analysis: LeaseAnalysis;
  sourceLabel: string;
}

const MAX_FILE_BYTES = 12 * 1024 * 1024;

const BENEFITS = [
  {
    number: "01",
    title: "A risk read on every clause",
    body: "A small on-device model classifies each clause by topic and risk level. Explicit red-flag cues catch known one-sided phrases, so you can see exactly why something was flagged.",
    icon: ScanText,
  },
  {
    number: "02",
    title: "Plain-English explanations",
    body: "No legalese. Each flagged clause gets a short explanation of what it could mean for you and a concrete change to ask for before signing.",
    icon: MessageSquareText,
  },
  {
    number: "03",
    title: "Words for the awkward email",
    body: "Turn every flag into a ready-to-send note to your landlord. Calm, specific, and easy to edit — so asking for a better lease feels normal.",
    icon: Sparkles,
  },
];

function App() {
  const [inputText, setInputText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<BusyState>("idle");
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const runAnalysis = useCallback(async (text: string, sourceLabel: string) => {
    const cleaned = text.replace(/\r\n?/g, "\n").trim();
    if (cleaned.length < 80) {
      setError("Add a little more text — a lease usually has a few clauses. Or try the sample lease.");
      return;
    }

    setError(null);
    setBusy("analyze");
    await new Promise((resolve) => window.setTimeout(resolve, 420));

    try {
      const analysis = analyzeLease(cleaned);
      if (analysis.clauses.length === 0) {
        setError("We couldn't find any clauses to read. Try pasting more of the lease.");
        return;
      }
      setResult({ analysis, sourceLabel });
      scrollToTop();
    } catch {
      setError("Something went wrong while reading that lease. Please try again.");
    } finally {
      setBusy("idle");
    }
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > MAX_FILE_BYTES) {
        setError(
          `That file is ${formatFileSize(file.size)}. Please use a file under 12 MB, or paste the text.`,
        );
        return;
      }

      setError(null);
      setBusy("file");
      try {
        const text = await extractTextFromFile(file);
        setInputText(text);
        setFileName(file.name);
        setBusy("idle");
        await runAnalysis(text, file.name);
      } catch (err) {
        setBusy("idle");
        setError(
          err instanceof Error
            ? err.message
            : "We couldn't read that file. Try pasting the text instead.",
        );
      }
    },
    [runAnalysis],
  );

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
    event.target.value = "";
  };

  const handleSample = () => {
    if (busy !== "idle") return;
    setInputText(SAMPLE_LEASE);
    setFileName("Sample lease");
    setError(null);
    void runAnalysis(SAMPLE_LEASE, "Sample lease");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy !== "idle") return;
    void runAnalysis(inputText, fileName ?? "Pasted lease");
  };

  const handleDrop = (event: DragEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDragging(false);
    if (busy !== "idle") return;
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy === "idle") setDragging(true);
  };

  const handleReset = () => {
    setResult(null);
    setInputText("");
    setFileName(null);
    setError(null);
    scrollToTop();
  };

  const buttonLabel =
    busy === "file" ? "Reading file…" : busy === "analyze" ? "Reading clauses…" : "Check my lease";

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header />

      {result ? (
        <Review
          key={`${result.sourceLabel}-${result.analysis.riskScore}-${result.analysis.clauses.length}`}
          analysis={result.analysis}
          sourceLabel={result.sourceLabel}
          onReset={handleReset}
        />
      ) : (
        <main id="main-content" className="shell shell--landing">
          <section className="hero">
            <div className="hero__copy">
              <p className="eyebrow">
                <span className="eyebrow__rule" aria-hidden="true" />
                On-device lease reader
              </p>
              <h1>
                Know what you&apos;re <span className="hl">signing.</span>
              </h1>
              <p className="hero__lede">
                A lease is long, and the expensive parts hide in plain sight. Clause &amp;
                Effect reads every clause right here in your browser, flags the ones worth
                questioning, and gives you the words to ask.
              </p>
              <ul className="trust-row" aria-label="How Clause and Effect protects you">
                <li>
                  <LockKeyhole size={17} strokeWidth={2.1} aria-hidden="true" />
                  Nothing uploaded
                </li>
                <li>
                  <ScanText size={17} strokeWidth={2.1} aria-hidden="true" />
                  Every clause read
                </li>
                <li>
                  <MessageSquareText size={17} strokeWidth={2.1} aria-hidden="true" />
                  A ready-to-send email
                </li>
              </ul>
            </div>

            <form
              className={`drop-card card${dragging ? " is-dragging" : ""}`}
              onSubmit={handleSubmit}
              onDragOver={handleDragOver}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <div className="drop-card__head">
                <div>
                  <p className="eyebrow eyebrow--small">Start here</p>
                  <h2>Read my lease</h2>
                </div>
                <span className="ai-badge">
                  <Sparkles size={13} strokeWidth={2.2} aria-hidden="true" />
                  On-device AI
                </span>
              </div>

              {fileName && (
                <div className="file-chip">
                  <FileText size={16} strokeWidth={2.1} aria-hidden="true" />
                  <span className="file-chip__name">{fileName}</span>
                  <button
                    type="button"
                    className="file-chip__remove"
                    onClick={() => setFileName(null)}
                    aria-label="Remove file name"
                  >
                    <X size={14} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                </div>
              )}

              <label className="sr-only" htmlFor="lease-text">
                Paste your lease text
              </label>
              <textarea
                id="lease-text"
                className="lease-input"
                value={inputText}
                onChange={(event) => {
                  setInputText(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste your lease here, or drop a PDF / TXT file onto this card…"
                spellCheck={false}
                aria-describedby="lease-note"
              />

              <div className="drop-card__actions">
                <div className="drop-card__tools">
                  <button
                    type="button"
                    className="tool-button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy !== "idle"}
                  >
                    <Upload size={15} strokeWidth={2.2} aria-hidden="true" />
                    Upload file
                  </button>
                  <button
                    type="button"
                    className="tool-button"
                    onClick={handleSample}
                    disabled={busy !== "idle"}
                  >
                    <Sparkles size={15} strokeWidth={2.2} aria-hidden="true" />
                    Sample lease
                  </button>
                </div>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={busy !== "idle"}
                >
                  {buttonLabel}
                  <ArrowRight size={17} strokeWidth={2.3} aria-hidden="true" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                className="sr-only"
                tabIndex={-1}
                onChange={handleFileInput}
              />

              {error && (
                <p className="form-error" role="alert">
                  <CircleAlert size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}

              <p className="drop-card__note" id="lease-note">
                <ShieldCheck size={15} strokeWidth={2.1} aria-hidden="true" />
                Read in this browser. No upload, no account, no saved copy.
              </p>
            </form>
          </section>

          <section className="benefits" aria-label="What you get">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <article className="benefit" key={benefit.number}>
                  <div className="benefit__top">
                    <span className="benefit__number">{benefit.number}</span>
                    <span className="benefit__icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                  </div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.body}</p>
                </article>
              );
            })}
          </section>
        </main>
      )}

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <BrandMark size={28} />
            <span>
              <strong>Clause &amp; Effect</strong>
              <small>Read the fine print before you sign.</small>
            </span>
          </div>
          <p>No accounts. No servers. No tracking. Just a clearer look at the paper.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
