---
name: playbooks
description: Ordered recipes that chain several skills to finish a whole job, with the points where the user decides. Holds one playbook so far, "from taste to finished piece", which finds what the user likes with afinalo, turns it into criteria, and has juez create and judge until something passes. Use when the user asks for a playbook by name, or wants the whole path from "I don't know what I want" to a finished, checked piece, such as a cover, a logo, a name or a page. In Spanish, "playbook", "del gusto a la pieza", "llévalo de principio a fin", "encuentra mi gusto y hazlo". Not for one step alone, since afinalo chooses among options and juez checks against criteria.
---

# Playbooks

A skill knows how to do one thing. A playbook knows in what order to do several, what passes from one to the next, and where the user decides. It holds no method of its own: when a step names a skill, open that skill and follow it.

## How to run one

1. Pick the playbook that matches the job. If none does, say so and use the skills directly.
2. Copy its steps, word for word, into your task list or into your first message, before any other item. A step you skip stays on the list with its reason: `skip: criteria already saved`. That way nothing disappears quietly.
3. Look for what already exists. Start at the first step whose result is missing.
4. If a skill isn't installed, do that step from its one-line purpose, and tell the user which one was missing.
5. Stop at each **You decide**. The rest runs without asking. If the user is away and the step can be undone, go on with your best guess and leave the question where they will see it.

## From taste to finished piece

For when the user will know it when they see it, and wants the result finished.

| Step | Skill | Leaves behind |
| --- | --- | --- |
| 1. Say what is being made, for whom, and its fixed limits | none | A brief of a few lines |
| 2. Show rounds of options to mark yes or no | `afinalo` | Marks |
| **You decide:** the marks | | |
| 3. Write the taste as criteria that can be checked by looking | `afinalo`, then `juez` step 1 | Criteria |
| 4. Examine the judge with the marks, and correct the criteria | `juez` step 2 | Criteria that match the user, and by how much |
| **You decide:** are these criteria true? Go on with them while waiting | | |
| 5. Create several ideas, judge, and improve the best until it passes | `juez` steps 3 to 5 | One piece that passes, and the discarded ones |
| 6. Show everything, discarded pieces too | `juez` step 6 | A page or a message to answer |
| **You decide:** yes or no to each piece | | |
| 7. Correct the criteria where the user and the judge disagree, and save them | `juez` step 6 | Criteria for next time |

What passes between the two skills is the criteria, never the whole conversation. So:

- With saved criteria, start at step 5. Examine the judge first if there are marks and it was never done.
- With marks but no criteria, start at step 3.
- With only one winner in the rounds and nothing to build, stop after step 3. The user already has their choice.

If the user hasn't answered at step 7, save the criteria marked as provisional, with the date.

Nothing gets published or replaced at the end of the playbook without its own yes.

## Adding a playbook

Write one when the same skills have been chained in the same order at least twice, or when the user asks for it. Keep it to a table like the one above. If a step needs explaining, the explanation belongs in a skill. When there are several, give each its own file in `playbooks/` and leave here only the list of when to use which.

The idea of a playbook as a list of steps that calls skills comes from [pstack](https://github.com/backnotprop/pstack), by Lauren Tan. No text was copied from it.
