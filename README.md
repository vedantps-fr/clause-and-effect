# Clause & Effect

**Know what you're signing.** An on-device AI lease reader that flags risky clauses, explains them in plain English, and drafts your negotiation email — without uploading your lease.

Built for **SLAY HACKS 2026** by **Vedant** (solo).

**Live demo:** https://vedantps-fr.github.io/clause-and-effect/

**Demo video (55s):** https://vedantps-fr.github.io/clause-and-effect/demo.mp4

## Screenshots

| Landing | Lease review |
| --- | --- |
| ![Landing](./docs/screenshots/01-landing.png) | ![Review](./docs/screenshots/02-review.png) |

![Clauses and email draft](./docs/screenshots/03-clauses-and-email.png)

## The problem

Most people signing a lease are not lawyers, and the expensive parts are rarely the rent number. They are the deposit that is never returned, the landlord who can walk in without notice, the tenant who agrees to pay for every repair, or the arbitration clause that quietly takes away the right to go to court. These clauses sit inside a long document, written in dense legalese, at the exact moment someone is stressed and in a hurry to secure housing.

Large-language-model lease reviewers usually work by uploading a private document to a cloud service. That asks a renter to hand over their address, income details, and personal circumstances to a company they have never met. Clause & Effect takes the opposite approach: **the whole review runs locally in the browser**.

## What it does

Clause & Effect is a single, calm flow:

1. **Bring a lease.** Paste the text, upload a `.pdf`, `.txt`, or `.md` file, drag a file onto the card, or click **Sample lease**. PDFs are parsed in the browser with `pdfjs-dist`; nothing is sent to a server.
2. **Read the review.** Every clause is split, scored, and given a plain-English explanation. The top summary shows an **Attention read** out of 100, a risk level, and the count of high-concern, worth-asking, and standard clauses.
3. **See the reasoning.** Open any flagged clause to view:
   - the topic the model assigned,
   - the risk level from both the explicit red-flag rules and the on-device risk model,
   - a short explanation of what the clause could mean for a renter, and
   - a concrete change to ask the landlord for.
4. **Ask before signing.** All flagged clauses are turned into a short, polite email to the landlord. Copy it with one click (or press Ctrl+C if your browser blocks clipboard access), fill in the bracketed details, and make it yours.
5. **Check the rest.** Switch to **All clauses** to read the standard clauses too, with no alarm bells.

## How the AI works

All of the intelligence lives in `src/lib`, runs in the browser, and trains in a few milliseconds on page load.

### Two on-device models

- **Risk model (3 classes):** high concern, worth asking, standard.
- **Topic model (7 classes):** money & deposit, entry & privacy, repairs & condition, guests/pets/use, term & renewal, disputes & liability, general terms.

Both are **multinomial logistic regression** classifiers trained with deterministic SGD on **72 hand-labelled residential lease clauses** (`src/lib/training.ts`). Features include meaning-bearing unigrams and adjacent phrase bigrams such as `without notice`, `as is`, `non refundable`, and `late fee`. Because the vocabulary is small, every prediction can be inspected: the card shows the predicted topic and confidence, and the clause detail shows the risk model's confidence for flagged clauses. For clauses flagged by the model without an explicit rule, it also shows the words that nudged the prediction.

### Transparent red-flag rules

A pool of **19 transparent red-flag cues** (`src/lib/catalog.ts`) catches known one-sided phrasings, highlights the exact issue label, and supplies the explanation and negotiation ask. Examples:

- entry without notice,
- tenant responsible for all repairs, accepted as-is, or waiving habitability rights,
- non-refundable security deposit,
- rent increase at any time or unilateral lease changes,
- immediate termination without notice,
- jury trial / arbitration waiver,
- daily late fees or high interest,
- strict guest limits and automatic renewal,
- one-sided attorney fees.

The model and the rules work as a team: the rules never let a known high-risk phrase be downgraded, while the model can raise a clause that the rules did not catch. A clause's final risk is the higher of the two signals, so the result is explainable and conservative.

### Attention score

`riskScore = round(100 × (3 × high + 2 × caution + 1 × standard) / (3 × total clauses))`.

Bands: **High attention** 65+, **Worth a close look** 40–64, **Mostly standard** below 40.

## Privacy by architecture

- **No backend, no accounts, no API keys, no analytics, no runtime network calls after the page loads.** The app is static files.
- **No storage.** Leases, extracted PDF text, analysis results, and email drafts live only in memory for the open tab. Reloading clears everything.
- **On-device PDF parsing.** `pdfjs-dist` runs with a bundled local worker; the PDF file is read into memory in the browser.
- **No personal data in the repository.** The sample lease is fictional and the training clauses are generic examples written for this project.
- Fonts are bundled locally through Fontsource (`Orbitron Variable` for display, `Manrope Variable` for interface copy).

## Tech stack

- **React 19 + TypeScript + Vite**
- **Vitest** — 20 unit tests across tokenizer, model fit, warning-rule analysis, clause splitting, summary, and email generation
- **pdfjs-dist** — on-device PDF text extraction
- **lucide-react** — icons
- **@fontsource-variable/orbitron**, **@fontsource-variable/manrope** — local fonts
- Hand-written responsive CSS (no UI framework)

## Run it locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (default `http://127.0.0.1:5173`).

```bash
npm test        # 20 unit tests
npm run build   # type-check and production build
npm run preview # serve the production build
```

## A short tour

1. On the landing page, click **Sample lease** — the whole review is generated on-device in under a second.
2. The default **Needs attention** view puts high-concern clauses first. The first one is expanded; open others to see the plain-English explanation, negotiation ask, topic confidence, and risk-model confidence.
3. Look at the **Ask before you sign** card on the right. It turns every flagged clause into a polite email draft; **Copy email draft** copies it.
4. Switch to **All clauses** to read the rest of the lease.
5. Try **Upload file** with any text-based PDF lease, or paste your own text. If a PDF is a scanned image with no text layer, the app tells you to paste the text instead.
6. Click **Read another lease** to start over.

## Project map

```text
src/
  lib/
    types.ts        Domain types
    training.ts     72 hand-labelled lease clauses (risk + topic)
    model.ts        Tokenizer, softmax logistic regression, explainability, lazy training
    catalog.ts      Topic metadata + 19 transparent red-flag rules and negotiation asks
    analyze.ts      Clause splitting, hybrid risk decision, attention score, email draft
    sample.ts       Fictional sample lease (13 clauses)
    extract.ts      Browser-only PDF / TXT extraction with safe error messages
  components/
    Header.tsx      Brand, on-device privacy pill
    ClauseCard.tsx  Expandable clause review with reasoning
    RiskBadge.tsx   High concern / worth asking / looks standard pills
    CopyButton.tsx  Clipboard copy with selection fallback
  pages/
    Review.tsx      Summary verdict, filters, clause list, email sidebar
  App.tsx           Landing + upload/paste flow + review handoff
  styles/           Design tokens, landing, review, responsive rules
```

## Honest limits

- **A reading aid, not legal advice.** Tenancy law varies by country, state, and city, and this tool does not know local statutes. It helps renters spot and question one-sided language; it is not a substitute for a tenant union or housing lawyer.
- **English / US-style residential leases.** The training examples and rules assume English lease language and common US rental concepts.
- **Small, explainable model.** The risk and topic models learn from 72 generic clauses, not a large corpus. They are intentionally small, inspectable, and fast rather than omniscient; an unusual clause outside the rules and vocabulary can be missed. The rules catch the common high-risk patterns.
- **PDFs need a text layer.** Scanned image-only PDFs cannot be read without OCR; the app asks the user to paste the text instead.
- **Risk thresholds are judgment calls.** The "high attention" bands and rule selection are designed to favor asking a question over staying silent; many flagged terms are negotiable rather than illegal.
- **Placeholders in the email.** The draft uses `[Landlord / property manager]`, `[property address]`, and `[Your name]` so nothing is invented about the user.

## Third-party resources and AI disclosure

Open-source libraries used: React, Vite, Vitest, pdfjs-dist, lucide-react, Fontsource (Orbitron, Manrope). All training clauses, rules, explanations, sample lease, and negotiation asks were written for this project. AI coding tools assisted implementation and documentation; the concept, requirements, design direction, testing, and final review were directed by the solo participant.

## License

MIT — see `LICENSE`.
