---
name: juez
description: Judges work against written criteria and improves it until it passes. One agent creates, a different and demanding one scores what it can see (screenshots, the real output), and the loop repeats; the user gets the winner, the scores and what was discarded. Works with criteria from anywhere, such as rules of taste, a brand guide, a client brief or a few liked examples, and tests the judge against the user's own past choices before trusting it. Use when the user wants quality checked by something other than its author, says "judge this", "score these", "don't show me anything that doesn't meet my criteria", "keep going until it's good", or asks which of several versions fits their taste. In Spanish, "juez", "puntúa", "que pase mis criterios", "repite hasta que pase", "enséñame lo descartado". Not for discovering a taste the user can't describe yet (afinalo does that), or for checks a program can settle, such as tests, types or contrast.
---

# Juez

An agent grading its own work is too kind to it. So split the job: one agent makes, another one judges, and neither does the other's part. The user stops seeing versions they would have rejected in a second.

A judge is only as good as its criteria. In the case this skill comes from, a judge with no criteria agreed with the person's 47 past choices 22 times, one with badly worded criteria 20 times, and one with corrected criteria 39 times. Saying yes to everything would have agreed 33 times. That is why the judge gets examined before it judges.

## 1. Get the criteria

Take them from what exists: rules the user wrote, rules saved from earlier choices, a brand guide, a brief, or examples they liked and disliked.

If there are none, don't invent them. Ask for three things they like and three they don't, or offer rounds of options with `afinalo` if it is installed. If the user wants to go ahead anyway, write your best guess, mark it as yours, and say the scores mean little until they correct it.

Write three to seven criteria. Each one:

- can be answered by looking at the result, without asking anyone and without reading how it was made;
- says what counts, what doesn't, and what a low score looks like;
- covers one thing. If a piece could be right on half of it, split it.

What a program can settle, such as a word count, a number of inks or a contrast, isn't a criterion for the judge. List it apart, check it with the program every round, and treat a failure as breakage.

Then set the bar before seeing any work: the scale, the score needed, and whether one failure is enough to reject. For example, 0 to 10, with 8 or more in every criterion. An average hides the one thing that ruins a piece.

## 2. Examine the judge

If there are past choices, use them. Around fifteen in total or more, with some of each kind, gives a useful signal. With fewer, skip this step and say so.

1. Shuffle the pieces and give them neutral labels. Keep the answers in a place the judge isn't given.
2. A fresh agent scores them with the criteria and nothing else.
3. Compare with the user's choices, and with two simple rivals: always giving the most common answer, and a judge without criteria. If the judge doesn't beat both, its criteria don't carry the user's taste yet.
4. Look at the misses. Several with the same reason point to a badly worded criterion, not to a bad judge. The rejected favourite is the most useful one: ask what it does that the wording forbids.
5. Fix the wording and repeat with a new agent. Two corrections are usually enough.

With thirty or more, set aside a third, with some of each kind, and use them only once, at the end. That only counts if whoever writes the criteria never saw them, so have a script split the file before you open it. With fewer, or if you have already read them all, say that the score is optimistic because the criteria were corrected on the same choices.

Don't add a criterion for one odd case. Report it as a miss.

## 3. Create

Give the creator the brief, the criteria and the bar, and the examples if there are any. In the first round ask for three or four pieces built on different ideas, not one idea in four colours. They should be real and working, because a description can't be judged.

## 4. Judge

Use a new agent each round, with no memory of making the piece. Tell it:

- that it didn't make this, and that judges tend to approve mediocre work;
- to look at the real thing by itself: its own captures, at the sizes and in the states people will meet, trying it if it can be used. For text or sound, the piece as its audience gets it, in its place, such as a subject line inside an inbox;
- to judge what is visible and never excuse a flaw by reading the source or the author's notes;
- what the numbers mean: correct is a 6, good enough to sit beside the pieces the user liked is an 8, and a 10 almost never happens;
- to look for breakage apart from the criteria: hidden text, controls that don't answer, a layout that falls apart;
- not to invent flaws to look strict.

It returns, for each piece: the scores, pass or not, the best thing, the visible flaws from worst to mildest with where they are, and one sentence of reason. In the first round it also picks the one that can go furthest, which may not be the highest score.

## 5. Repeat

The creator gets the list of flaws and fixes them in order, without changing the idea or adding things. Copy each round to a new place, so earlier ones can still be shown.

Stop when it passes, after five rounds, or when two rounds in a row don't improve. If it stalls, change the idea instead of polishing, or question the criterion that blocks it. Never lower the bar quietly: that is the user's call.

A pass can still carry flaws. If the user would notice one in the first look, do one last round for it, and judge that too. Leave the rest on the list.

## 6. Show

Lead with the piece that passed, in a form the user can open or use. Then:

- its scores, and the flaws the judge still sees;
- what was discarded, each with its reason in one line, and apart from it the earlier versions of the winner;
- how well the judge matched the user's choices, with the comparison from step 2, or that it wasn't examined;
- the criteria, so they can correct them. If you can build a page, make them editable there, with a yes and no for each piece and a button that copies the changes.

If nothing passed, say so and show the closest one with what it lacks.

Ask for their own yes or no on the pieces, the discarded ones too. Where they disagree with the judge, they are right and the criteria are wrong: correct them and save them, with the date, where later work will find them. Keep the user's choices out of public repositories.

## Without other agents

If you can't start separate agents, do each role in turn. Write the criteria and the bar before creating, judge only from what can be seen, and tell the user that maker and judge were the same, so the scores are kinder than they should be. The examination in step 2 isn't blind either, because you have seen the answers: use it to find badly worded criteria, and don't report its number as proof.

## Cost

A round of visual pieces can take many minutes. Start with small versions, and spend detail only on the one that goes on. For something quick, one round and one judge is fine.

## Where it comes from

The loop is known as evaluator-optimizer ([Anthropic, 2024](https://www.anthropic.com/research/building-effective-agents)), and separating maker and judge, with written criteria and screenshots, is described in [Anthropic's work on long-running apps](https://www.anthropic.com/engineering/harness-design-long-running-apps). The known biases of model judges are in [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685).
