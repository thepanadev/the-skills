# Finding the next rung

## Search method

Run these questions for each topic. Write down candidates freely, then apply the filter in SKILL.md.

1. **Name search.** Take each paraphrase and look for the term practitioners use. Search with the user's description plus the field. Confirm that the term returns the same thing they were describing.
2. **Prerequisite search.** List what the user has shown. Ask which concepts have all their prerequisites inside that list. That border is where learning is cheap. (Learning theory calls it the *outer fringe* of a knowledge state.)
3. **Hidden variable.** Find someone excellent in the field and read how they describe their process. What do they adjust that this user leaves to chance?
4. **Common root.** Put three of the user's projects or requests side by side. Is there one structure under all of them? If so, it is probably a threshold.
5. **Neighbouring field.** Who solved this same problem earlier under another name? Typography, film, music, games, architecture, biology and statistics are generous lenders.
6. **Scale change.** What if it were a hundred instead of three? Continuous instead of discrete? Checked by a machine instead of by eye? Made by the visitor instead of by the author?
7. **Capability check.** Read the current docs or release notes of the model and tools they use. Which abilities would change their last ten requests? Try one here before promising it.

## Telling a threshold from a nice idea

A threshold concept is transformative (the subject looks different afterwards), integrative (it joins things that seemed unrelated) and often a little uncomfortable at first. Two tests:

- Can you name at least three of the user's own problems that become the same problem?
- Would they rewrite an old prompt after understanding it?

If not, call it a step. If no candidate passes, say that there is no threshold this time. Inventing one is the easiest way to lose the user.

## Worked examples

The examples show the reasoning. Don't reuse their concepts by default.

**Name.** A restaurant owner writes: "the photo should have that thing where the plate is sharp and everything behind is like melted". The term is *shallow depth of field* (the melted quality is *bokeh*). It unlocks aperture, focal length and subject distance as things to ask for. Prompt: "Shallow depth of field, focus on the front edge of the plate, 85mm look, background lights as soft bokeh." Check: the plate's edge is sharp and the background isn't.

**Step.** Someone who cleans the same sales export every Monday with an agent, and always spots the same two errors by eye, already knows what "right" means. The step is an *automated check*: ask for the two errors to be written as tests that run before the file is delivered. Prerequisites shown: they can describe both errors exactly. Check: break a row on purpose and see it get caught.

**Threshold.** A novelist asks separately for help with a flat dialogue, a slow chapter and an ending that doesn't land. The common root is *stakes*: what each character stands to lose in the scene. Three problems become one question, and the next prompt changes from "make this dialogue livelier" to "what does each of them lose if they tell the truth here?".

**Rejected candidate.** For a user who builds landing pages: "learn about design systems". True, popular, and equally valid for any web person. No quote leads to it. Dropped.

## When the edge is the model, not the person

Sometimes the user already asks at the top of the field. The rung is then the frontier: what can't be done well yet, and how to work around it. Say where the limit is, what would test it, and which other tool or professional crosses it.
