# Independent retro · application studies

Scope: art direction and a small interaction proof. Neither the brand system nor a production application is being changed by this branch.

## GO — completed

1. **Freeze one fixture, then change the mode.** The first agent studies compared a patch inspector with a log viewer. The revised workbench and terminal use Local 024, `fix/cache-key`, the same interrupted check and the same prior-run receipt. The personal-assistant proof uses one explicitly pending Thursday 11:00–11:30 decision and three calendar results. This reveals whether differences are visual or semantic.
2. **Make the interaction falsifiable.** `behavior-proof.html` uses the actual v2.2 color values and shared fixture strings. The Ember focus ring sits outside the control with a neutral gap; the Cobalt evidence marker is contained in its own receipt. The user can inspect an unknown result, toggle monochrome terminal labels, and simulate accepting or declining the meeting change. It never changes a calendar or executes a command. `verify-behavior.mjs` ran 51 checks on a local headless browser: both modes, visible keyboard focus, all buttons, equal workflow states, four viewport sizes, zero HTTP requests and zero uncaught errors. See `behavior-proof.json`. This is browser evidence for the proof only, not native or WCAG conformance.
3. **Check what is actually committed.** `verify-studies.mjs` compares each exported plate with its declared SHA-256 and brand revision, prevents duplicate/out-of-directory paths, and makes the art pack's asset check repeatable. Large, self-contained HTML exports are kept in a ZIP with their original bytes so the existing brand validator's 1 MB standalone HTML limit is honored without changing production validation.

## NO-GO — leave out of production

- A proposed raster image is not a confirmed design token or finished accessibility implementation. The direct Ember/Cobalt contrast pairs are 1.08:1 (light) and 1.27:1 (dark); a neutral separation is needed for focus visibility. Do not infer the quality of a live app from pixels in a mockup alone.
- The faceted swift head is a good 24/32 px personal-agent character. At 16 px the eye and feather detail disappear; the production micro mark remains the safer reference. No replacement of the studio logo or shipping avatar is approved.
- Mail and Calendar remain NO-GO as fixture references after checks exposed inconsistent counts or dates. The two exploration images remain under `unselected/`, not in the curated book.
- Do not make a new global agent rule, install another tool, change generation credentials, or alter the official brand tokens. The existing repo direction and validator are sufficient. The useful additions are the small, repeatable study-specific checks above, not more standing instructions.
