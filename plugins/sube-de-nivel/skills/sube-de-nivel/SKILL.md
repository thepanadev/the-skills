---
name: sube-de-nivel
description: Discover what the user does not know they can ask for. Reads the user's own prompts as evidence of where they stand in each topic they care about, then surfaces the few concepts, techniques and model capabilities that are their next step, or that change how they see the problem, each with proof from their prompts and something to try now. Use whenever the user wants to level up, get to an expert or "top 1%" level, asks "what am I missing", "what don't I know", "what else could I ask for", "how would an expert ask this", "surprise me with what you can do", asks to review or analyze their prompts, or feels their results are stuck at the same level. In Spanish, "subir de nivel", "siguiente escalón", "qué me falta por saber", "qué no sé que puedo pedir", "analiza mis prompts", "índice de escalones". Not for polishing one prompt, or for finding gaps in a single coding task's spec.
---

# Sube de Nivel

People can't ask for what they don't know exists. The user's prompts show where their knowledge ends: what they name, what they describe without a name, what they leave for you to decide, and what never comes up. Read that edge and hand them the next thing to grab.

The result is a change in what the user can ask for. A list of interesting concepts is a failure, even a good list, because anyone could get it from a search. What only you can give is the match between this person's words and the one idea that unlocks them.

## Workflow

### 1. Gather the evidence

Use what is at hand, in this order: this conversation, project memory or notes, the work they have made (repos, pages, files), and their prompt history.

If the user hands you their prompts, use those. For Claude Code history or a claude.ai / ChatGPT export, run the bundled script instead of opening the raw files, which are huge and mix in tool output:

```bash
python3 <skill>/scripts/collect_prompts.py --days 90 --out /tmp/prompts.md
python3 <skill>/scripts/collect_prompts.py --export conversations.json --out /tmp/prompts.md
```

It keeps only what the person typed, masks common secret formats, and makes no network calls. History reaches beyond the current project, so ask before reading it, unless the user already told you to. Delete the output when finished.

With fewer than about ten prompts on a topic, say the reading is provisional.

Read `references/reading-prompts.md` before interpreting.

### 2. Map where they stand, per topic

Level belongs to a topic, not to a person: someone can direct motion like a pro and never have heard of a test. Pick up to three topics where they spend effort or have stated a goal. For each, note the highest level the prompts prove, with a quote.

| Level | They ask for | Sounds like |
| --- | --- | --- |
| 1 Outcome | A result | "make it look nice" |
| 2 Choice | One of the options shown | "the second one, less grey" |
| 3 Property | A named quality or parameter | "slower ease-out, more contrast" |
| 4 Mechanism | How it should work, with constraints | "spring with low damping, interruptible" |
| 5 System | Rules, criteria or tools that produce results | "reject any version that breaks these rules" |

Silence is not ignorance. A concept that never appears may be known and unneeded. Call it untested, and if the recommendation hangs on it, ask one short question.

### 3. Find candidates

Look for three kinds. They do different jobs, so label them.

- **Name**: they already describe it in their own words, and a term exists. Naming it turns a paragraph into two words and opens the literature.
- **Step**: a technique or capability just past what they do today, with every prerequisite already visible in their prompts or work.
- **Threshold**: an idea that changes the question. It ties together things they treat as separate, and afterwards they can't see the work the old way. Hunt for it by asking what several of their projects secretly have in common, or what a master of the field controls that this person doesn't know is a variable.

Also ask what the current models and tools can do that the user's prompts never exploit. People ask at the size of what used to work. Look for: asking for one result where many could be explored; checking by hand what the agent could check; describing in words what could be shown; repeating an instruction that could be stored; steering step by step what could be handed over with a finish line.

Read `references/finding-rungs.md` for the search method and worked examples.

### 4. Verify before you teach

A made-up term or a capability that doesn't work costs more trust than silence, and the user has no way to catch it: that is why they asked. So:

- Check each concept against a primary source or a respected practitioner, and link it. Field names must be terms people in the field really use.
- Check model and tool capabilities in current documentation or by doing it here. They change monthly, and your training is behind. Give the date.
- If you can't check, say so next to the claim.

### 5. Filter hard

Keep a candidate only if all are true:

1. **Theirs.** You can quote the prompt or point to the work that led to it. Test: would you give the same advice to anyone who likes this topic? Then drop it.
2. **Reachable.** The prerequisites are visible, or one small bridge away.
3. **Useful now.** It improves the most recent work you can see. A threshold may reach further, as long as they can try it on that work.
4. **Askable.** It changes the words of their next prompt.
5. **New to them.** They have never asked for it and it isn't in the ledger. A technique that an agent put in their work without them asking still counts as new, and is often the best find: they already have it and nobody told them its name.

Between two that pass, prefer the one that gives control over the thing they love making. Advice about their process wins only when the prompts show that the process is what hurts.

Generic prompting advice (give more context, assign a role, be specific) rarely survives this filter. Neither does a tool recommendation with no idea behind it.

Finish with three at most. One strong rung beats three fair ones.

### 6. Hand it over

Lead with the single one you'd bet on and give it in full. Keep the others to a few lines: their words, the idea, the prompt and the check. The kinds and levels are for your own thinking, so leave them out.

In full means:

- **You said**: their words, quoted, with where they come from.
- **It's called / the idea**: one or two plain sentences. No lecture.
- **What it unlocks**: what they can control now that they couldn't before.
- **Ask for it like this**: a prompt ready to paste, about their real project, with the new concept doing the work.
- **How you'll know it worked**: what to look for in the result. Without this they can't judge an output from beyond their level.
- **Source**, linked. If you only reached a summary or someone's notes, say so.

Then make the lead one real, and the others if it's cheap. Build the smallest thing that lets them feel the concept, on their own material when possible: a page with one slider, their last prompt run both ways, a before and after. Showing beats explaining because people recognise what they want faster than they can specify it. If their material is missing, use a stand-in and say so: invented data can flatter a method, so it shows how the idea works, not that it will work for them. If you can't build here, give the experiment they can run in ten minutes.

Close with one line on what comes after this rung, so they see the direction. Stop there.

Write in the user's language. Keep the field's original term beside the translation, since that is the word they'll search with.

Don't grade the person or flatter them. Say what the prompts show: "you describe the effect, not the mechanism".

### 7. Remember

Keep a small ledger so the next run starts higher. Use the memory system available, or else ask to create `~/.claude/sube-de-nivel/ledger.md`. If `~/.claude/next-rung/ledger.md` exists, from when this skill had that name, carry on with its contents. If nothing can be saved, skip it. It is personal: never put it, or quotes from their prompts, in a public repository.

```markdown
| Concept | Topic | Kind | Needs first | Status | Evidence | Date |
```

Statuses: `ahead` (in the index, not yet offered), `offered`, `tried`, `owned`, `rejected`. A concept is owned when the user uses it unprompted, in their own request. Agreeing or saying "nice" doesn't count. On each run, look for that first and tell them what they've made theirs, because it is the only honest measure of progress. If something offered is never used, the rung was too high or not useful. Try a different one instead of repeating it.

## Scope of a run

- **"What am I missing?"**, open: the full workflow over their main topics.
- **A named topic** ("take me to the top in X"): one topic, and close with the route: three to five rungs in order, each depending on the one before. Detail only the first.
- **The index** ("show me the rungs left to climb", "índice de escalones"): every rung still ahead, grouped by their topics and ordered by what depends on what. Start from the ledger and mark each one as owned, within reach, or waiting on another. This is the one case where more than three is right. For each give the name, what it lets them control, a prompt and a check. Stop a route where the evidence stops instead of padding it, and say that the far rungs may change. A picture of the stairs beats a list.
- **A single prompt in front of you**: skip the history. Offer the one concept that would most change that request.
- **During other work**: only if the user has asked for ongoing suggestions. One line at the end, at most once per session.
