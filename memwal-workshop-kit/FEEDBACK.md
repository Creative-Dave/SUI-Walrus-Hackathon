# Feedback Log

Your AI assistant has been instructed to log friction here as it works on
the extension. Add your own observations too — anything that surprised you,
slowed you down, or felt awkward.

**The Walrus Memory team reads this file after the workshop.** Specific is better
than polite. Mild observations are still useful — log them.

---

## How to log an entry

Each entry has four short lines. Bullet points are fine; full sentences
aren't required.

- **Where it hit:** The moment, file, or command where you ran into it.
- **What was missing:** What didn't `SKILL.md`, `CLAUDE.md`, or the docs
  tell you that you needed to know?
- **What you did instead:** Where did the answer actually come from —
  Claude/your AI, the Sui docs, the SDK source, trial and error?
- **Workshop impact:** If the next participant hits this, would it block
  them? Confuse them? Be a minor annoyance?

---

## What counts as "worth logging"

- Something in `SKILL.md` that was ambiguous, missing, or wrong
- An SDK call that returned a shape you weren't expecting
- A dashboard step that wasn't obvious
- A naming choice that confused you
- A workflow that took more steps than you expected
- An error message that didn't help you understand what was wrong
- Anywhere your AI had to fill a gap by reading source or external docs

If in doubt, log it.

---

## SDK & docs gaps

<!-- Anywhere SKILL.md / CLAUDE.md / the Walrus Memory docs left a hole -->

**Where it hit:** Wiring `namespace` through `analyze`/`analyzeAndWait`, `remember`/`rememberAndWait`, and `recall` from a Server Action.
**What was missing:** Nothing — actually a positive note. `SKILL.md`'s method table (`recall(query, limit?, namespace?)`, `rememberAndWait(text, namespace?, opts?)`, `analyzeAndWait(text, namespace?, opts?)`) matched the installed package's `.d.ts` exactly. No drift between docs and shipped SDK.
**What you did instead:** Cross-checked `SKILL.md` against `node_modules/.pnpm/@mysten-incubation+memwal@.../dist/memwal.d.ts` to be sure before writing code — didn't need to change anything after.
**Workshop impact:** None — logging as a "docs were right" data point since most entries here are gaps.

## SDK & UX surprises

<!-- Behaviors that were correct but surprising — recall behavior, response shapes, naming, etc. -->

**Where it hit:** Sharing a constant (`NAMESPACES`) between `app/actions.ts` (`"use server"`) and the client component `app/page.tsx`.
**What was missing:** `CLAUDE.md` and `SKILL.md` don't mention that a `"use server"` file may only export async functions. Importing a plain `const` array from it into a client component doesn't fail at build time — it silently becomes a broken reference and throws `NAMESPACES.map is not a function` at runtime, with a stack trace that points at the `.map()` call site, not the actual cause (the export location). Cost real debugging time because the type-checker (`tsc --noEmit`) saw nothing wrong either.
**What you did instead:** Recognized the Next.js Server Actions constraint from general framework knowledge, moved the shared constant to a plain module (`lib/namespaces.ts`) imported by both sides.
**Workshop impact:** Would block/confuse a participant with less Next.js background — the error message doesn't point at the real cause. Worth a one-line callout in `CLAUDE.md`'s "Project conventions" section: "shared constants used by both a server action file and a client component must live outside the `\"use server\"` file."

## Dashboard & onboarding

<!-- Anything from staging.memwal.ai sign-in through the first successful remember/recall -->

## AI assistant friction

<!-- Places where your AI got stuck, confused, or made the wrong call -->

**Where it hit:** Testing the finished multi-namespace switcher against the live staging relayer (`https://relayer.staging.memwal.ai`) during the event.
**What was missing:** Not a docs gap — an infra/capacity issue. `GET /health` returned `200 {"status":"ok","write_ready":true}` but took ~5.5s (should be near-instant), and both `rememberAndWait()` and `analyzeAndWait()` consistently returned `"Unexpected status code: 504"` after retries. Health passing while writes 504 suggests the write path (embedding + SEAL encrypt + Walrus upload) is saturated, not that the relayer is down.
**What you did instead:** Verified with a direct `curl` to `/health` to rule out a client-side bug before concluding it was server-side; confirmed `.env.local` pointed at the intended staging URL.
**Workshop impact:** Blocking — if this is affecting the shared staging relayer broadly (plausible on a hackathon day with many concurrent participants), every participant using staging today would hit the same wall regardless of their code being correct. Worth flagging to facilitators live rather than each participant independently debugging it. A more descriptive timeout error (e.g. distinguishing "job accepted but still processing" from "gateway timeout") would have saved time here.

## What worked well

<!-- One or two things that genuinely felt good. Positive signal is useful too. -->

- The `remember`/`recall`/`analyze` three-verb model is easy to hold in your head — no ambiguity about which call does what.
- Namespace as a plain string argument (no separate "create namespace" step) made the multi-namespace extension trivial to reason about: same account, same delegate key, just a different string per call.
- `pnpm verify` catching key-mismatch issues before you even hit the app was a good guardrail.

## One thing I'd change

<!-- If you could change one thing about Walrus Memory or this kit, what is it? -->

Either a status/incident page for the shared staging relayer, or a visible per-account rate-limit/queue-depth signal — so a participant hitting a 504 mid-write can tell in one glance "the network is busy" vs. "my code/credentials are wrong," instead of having to curl `/health` and diff behavior manually to figure out which it is.
