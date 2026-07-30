# WORKFLOW.md

## Drill: Vague Prompt vs. Precise Prompt — Contact Form

I built the same feature — the Contact page form (name, email, message) —
twice, in two fresh Claude Code sessions, to compare what a one-line prompt
produces against a fully-specified one.

- **Round 1** (`round-1-vague`): prompt was just `build me a contact form`.
- **Round 2** (`round-2-precise`): prompt specified file conventions,
  react-hook-form + zod, accessibility requirements, exact validation
  behavior on blur, and a verification step (write and run tests).

## Correctness

Round 1's form rendered and looked fine at a glance, but its validation
logic was incomplete: **required fields could be submitted empty**. The
form only checked the email field's format and ignored missing name/message
entirely. I caught this by manually trying to submit a blank form — it went
through with no error. I had to point this out and ask for a fix in a
follow-up prompt, which defeats the point of round 1 being a single
uncorrected prompt, so I've left the original (broken) version in the
branch and noted the fix separately.

Round 2's validation was correct out of the box: empty required fields,
malformed email, and under-length messages were all caught, matching the
exact behavior I specified (inline error on blur, not just on submit).

## Accessibility

This was the one place Round 1 did better than expected — it used proper
`<label>` elements tied to each input, even without being asked. It did
not, however, announce errors to screen readers (no `aria-live` /
`aria-describedby`), since I never specified that in round 1. Round 2
included both, because I asked for it explicitly. Lesson: some baseline
quality comes "for free," but anything not stated is left to chance.

## Edge Cases

Round 1 handled zero edge cases beyond the happy path — no length checks,
no empty-field checks, no loading/submitting state. Round 2 covered all
four cases I specified in tests: valid submission, empty required fields,
invalid email format, and under-length message — and I could see the tests
pass because I'd asked for that verification step explicitly.

## Review Effort

Round 1 took under 15 minutes to generate, but I spent additional time
finding and fixing the empty-field validation bug — a bug that shipped
silently and I only caught because I manually tested it, not because
anything flagged it. Round 2 took 15–30 minutes, mostly writing the
detailed prompt, but needed no follow-up fixes because the tests it wrote
and ran caught issues before I ever touched the code.

**The mistake I caught:** Round 1 allowed the form to submit with empty
required fields — a real correctness bug that a casual glance at the
rendered UI would not have revealed.

**The actual lesson:** total time was roughly comparable, but round 1's
time was front-loaded and hid a real bug I had to find myself, while round
2's time was spent up front writing the prompt and was verified
automatically. Precise prompting didn't cost me net time — it moved the
cost from unpredictable post-hoc debugging to predictable up-front
specification.
