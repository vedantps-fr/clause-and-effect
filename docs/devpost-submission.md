# Clause & Effect — SLAY HACKS submission copy

## Tagline

Know what you're signing.

## Elevator pitch (short)

An on-device AI lease reader that flags risky clauses, explains them in plain English, and drafts your negotiation email — without uploading your lease.

## Built with

React, TypeScript, Vite, Vitest, CSS, Multinomial Logistic Regression, Client-side AI, PDF.js, Lucide React, Orbitron, Manrope, GitHub Pages

## Links

- Live demo: https://vedantps-fr.github.io/clause-and-effect/
- Source code: https://github.com/vedantps-fr/clause-and-effect
- Demo video (55s, narrated): https://vedantps-fr.github.io/clause-and-effect/demo.mp4
- Sample lease: built into the app (click **Sample lease**)

## Detailed description

### Inspiration

Most people signing a lease are not lawyers, and the expensive parts are rarely the rent number. They are the deposit that is never returned, the landlord who can enter without notice, the tenant who agrees to pay for every repair, or the arbitration clause that quietly takes away the right to go to court. These clauses sit inside a long document, written in dense legalese, at the exact moment someone is stressed and in a hurry to secure housing.

Cloud lease reviewers usually ask renters to upload a private document to a service they do not know. Clause & Effect takes the opposite approach: the entire review runs locally in the browser. Nothing is uploaded, nothing is stored, and the renter keeps control of their own paperwork.

### What it does

Clause & Effect is one calm flow:

1. **Bring a lease** — paste the text, upload a `.pdf`, `.txt`, or `.md` file, drag a file onto the card, or click **Sample lease**. PDFs are parsed in the browser with PDF.js.
2. **Read the review** — every clause is split, classified, and scored. A top summary shows an **Attention read** out of 100, a risk level, and counts for high concern, worth asking, and standard clauses.
3. **See the reasoning** — open any flagged clause to see the topic the model assigned, the risk-model confidence, a plain-English explanation of what the clause could mean, and a concrete change to ask the landlord for.
4. **Ask before signing** — all flagged clauses become a short, polite email to the landlord. Copy it with one click, fill in the bracketed details, and make it yours.
5. **Check the rest** — switch to **All clauses** to read routine clauses too, without alarm bells.

### How the AI works

All intelligence runs in the browser and trains on page load in a few milliseconds.

- **Two on-device models.** A 3-class risk model (high concern, worth asking, standard) and a 7-class topic model (money & deposit, entry & privacy, repairs & condition, guests/pets/use, term & renewal, disputes & liability, general terms). Both are multinomial logistic regression classifiers trained with deterministic SGD on 72 hand-labelled residential lease clauses. Features are meaning-bearing unigrams plus adjacent phrase bigrams such as `without notice`, `as is`, `non refundable`, and `late fee`.
- **Explainable by design.** The clause card shows the predicted topic with confidence and the risk-model confidence. For clauses raised by the model alone, it shows the words that nudged the prediction.
- **Transparent red-flag cues.** Nineteen explicit rules catch known one-sided phrasings, supply the issue label, and provide the plain-English explanation and negotiation ask. The model can raise a clause the rules did not catch, but never downgrades a known high-risk phrase. A clause's final risk is the higher of the two signals.
- **Attention score.** `round(100 × (3 × high + 2 × caution + 1 × standard) / (3 × total))`. High attention 65+, Worth a close look 40–64, Mostly standard below 40.
- **Local PDF extraction.** `pdfjs-dist` runs with a bundled local worker so PDF text never leaves the browser.

### Why it is different

- **No upload, no account, no database.** The app is static files with no backend, no API keys, no analytics, and no runtime network calls after load. Leases and email drafts live only in memory for the open tab.
- **Real, inspectable AI rather than a black box.** A small model trained in the browser plus published red-flag rules means every flag has a reason a renter can read and challenge.
- **Designed for the moment of signing.** One page, one action, no dashboard or sign-up wall. The primary output is not a risk score alone; it is a sentence a renter can actually send to their landlord.
- **Accessible PDF support without the cloud.** Upload a text-based PDF lease and get the same review locally.

### How we built it

React 19, TypeScript, and Vite with hand-written responsive CSS, Orbitron display type, Manrope interface copy, Lucide icons, and Fontsource-bundled fonts. Core logic lives in pure, tested modules: `model.ts` (tokenizer, softmax regression, top-feature explanations), `catalog.ts` (topic metadata and 19 red-flag rules), `analyze.ts` (clause splitting, hybrid risk decision, score, email draft), `sample.ts` (fictional 13-clause lease), and `extract.ts` (browser-only PDF/TXT extraction). There are 20 Vitest unit tests covering tokenization, model fit and held-out predictions, clause splitting, red-flag detection, risk summary, clean-lease handling, and email generation.

Third-party open-source libraries: React, Vite, Vitest, pdfjs-dist, lucide-react, Fontsource (Orbitron and Manrope). All training clauses, rules, explanations, sample lease, and negotiation asks were written for this project. AI coding tools assisted implementation and documentation; the concept, requirements, design direction, testing, and final review were directed by the solo participant.

### Challenges

- **Making a tiny on-device model useful.** With only 72 labelled clauses, the model needed strong features and a transparent safety net. Adding phrase bigrams and pairing the model with explicit rules gave accurate flags without false confidence.
- **Splitting real leases cleanly.** Leases arrive as numbered sections, heading lines, long paragraphs, or PDF text extractions. The splitter handles numbered headings, merges heading-only lines with the paragraph beneath them, and chunks very long blocks.
- **Keeping the UI calm.** A lease review can easily become a wall of warnings. The interface shows only flagged clauses first, expands one clause at a time, and keeps the negotiation email beside the list so the next step is always obvious.
- **Staying local with PDFs.** PDF.js was bundled and configured with a local worker so even file parsing happens on the device.

### Real-world relevance and next steps

Clause & Effect is usable today by a student, first-time renter, or tenant organizer with a laptop. It turns an intimidating document into a short list of questions and a ready-to-send email, without asking anyone to upload their lease to a server. Future improvements: multilingual leases, jurisdiction-aware notes, scanned-PDF OCR, side-by-side lease comparison, and optional offline PWA install.

### Honest limits

Clause & Effect is a reading aid, not legal advice. Tenancy law varies by country, state, and city, and the tool does not know local statutes. The model is intentionally small and explainable; unusual clauses outside its vocabulary and rules can be missed. Scanned image-only PDFs are not supported — the app asks the user to paste the text instead.

## Team

Solo participant: Vedant.
