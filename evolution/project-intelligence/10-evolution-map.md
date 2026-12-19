# The project evolution map

**Owner direction · December 19, 2026.** This chapter states the vision the earlier chapters serve. Where it differs from them, this chapter is the current direction.

Lattice should give a project a visual reference of its own evolution. A person opening the map should see what is being built in each part of the product, the ordered steps that move each part forward, what is blocked and why, which implementation choices are still open, what deserves attention first, and what the repository actually shows. The map is a semantic picture of the work, not a drawing of a dependency list.

> Working on the transport bar means finishing a sequence of steps before the next piece of UI can start. Some of those steps can be blocked. The arrangement view is a different branch of the same front end, with its own sequence. The map should make that architecture visible at a glance, together with the priorities, the open choices and the real repository status.

## What the map conveys

| Question | Answered by |
|---|---|
| What parts of the product exist and how do they relate? | Branches: a tree of product areas growing from the project's trunk |
| What must happen, in order, to move a part forward? | Stops along each branch, in step order |
| What is in my way? | Blockers on the stops they block, each with a reason and who or what clears it |
| What depends on work in another part? | Thin prerequisite links that end at a labelled interchange |
| Which implementation choices are still open, and which were taken? | Variant spurs at the step where the choice is made |
| What should I do first? | Priority derived from blockers, unlocks and owner decisions (chapter 04) |
| Does the repository agree with the plan? | Repository intelligence: commits, branches, pull requests, checks and issues attached to the stops they concern |
| How did we get here? | Settled stops and adopted variants stay on the map as the project's history |

The map serves the return visit of chapter 01. Its first screen still answers "Where was I?" and "What can proceed?", now located on a specific branch and step.

## Drawing the work

The visual language is a printed transit map. Lines hold to eight directions, corners are rounded, stops are ink-ringed and words are set beside the line.

| Element | Meaning | Behavior |
|---|---|---|
| Trunk | The project's foundation, drawn from the inception at the bottom | Everything else branches from it |
| Branch | One product area, such as Front-end UI, or a sub-area such as Transport bar | Follow, isolate or fold the branch |
| Route bullet | The branch name, set on its track | Identify the branch at every scale |
| Fork | Where a sub-area starts, on the step that opens it | A 45-degree split off the parent line |
| Stop | One step of the branch | Open its purpose, state, evidence and next action |
| Link and interchange | A prerequisite from another branch | Trace why this step waits on that one |
| Blocker | A recorded reason a step cannot proceed | Stop bar, reason and the person or event that clears it |
| Variant spur | An implementation choice at a step | Dashed while open, joins the line when adopted, fades when abandoned |
| Decision ring | An answer the owner must give | Compare options and their consequences |
| Repository marks | Commit evidence, unmerged work, pull requests, checks, issues | Inspect the source, its revision and its freshness |

Branches read upward. A step's prerequisites are always below it, so a blocker arrives from below and the frontier is near the top of its line. Track length never means time.

## Colour

Colour carries meaning on both stops and tracks. A track segment takes the meaning of the work it leads into: settled work, the active step, planned work, or a step that needs a decision or is blocked. Branch identity comes from position, the route bullet and the shape of the tree, never from a per-branch hue.

The palette is the SEPTA Metro family at its printed tones on a warm grey field. Meanings the transit map has no colour for are extrapolated from its own neutrals. Black ink outlines and thick strokes carry legibility where a bright tone is close to the field.

| Role | Colour | Family source |
|---|---|---|
| Field | `#C9C8C0` | Owner choice |
| Ink and text | `#181818` | Map lettering |
| Neutral route | `#3C6084` | Regional rail slate |
| Planned / uncommitted | `#787878` | Map mid grey (extrapolated) |
| Active | `#306CB4` | L line blue |
| Settled or done | `#609C3C` | T line green |
| Needs a decision | `#F0D800` | G line yellow |
| Blocked | `#C0183C` | PATCO red |
| Review | `#603090` | M line purple |
| Focus and selection | `#D86024` | B line orange |

The meanings stay fixed across projects. These values replace the charcoal samples in chapter 06 for the transit rendering. The rule from chapter 06 still applies: the stop centre shows stored state, a ring shows attention, an outline shows focus, and every colour has a non-colour cue (hollow, dot, check, stop bar, ring).

## How the branches are laid out

The layout is trunk-and-branch, built the way a git history graph assigns lanes:

1. **The area tree decides the lanes.** The trunk takes a lane. Each branch takes the free lane nearest its parent, right before left, for the rows it spans. A lane is reused once the branch that held it has ended, which keeps the map compact.
2. **Steps run up their line in order.** Height comes from the prerequisite chain, so every prerequisite sits below its dependent.
3. **A sub-branch forks off the step that opens it** with a 45-degree piece.
4. **Links between branches are thin lines, never tracks.** Each long link gets its own offset channel, so a link never hides behind a line.
5. **Variants are short spurs** beside the step where the choice is made, so alternatives sit next to each other for comparison.
6. **Sibling order follows the links.** A branch sits on the side nearest the branches it shares links with, which keeps crossings low. This is a tie-breaker inside the tree, never a replacement for it.
7. **Stability comes first.** A branch keeps its lane once placed. Adding a branch or a step never reshuffles existing work (chapter 06, "How the tree adjusts itself").

Placement, octilinear routing, fillets and the clearance audit already exist in the Chain engine (branch `lattice-chain`, `chain/core/src/layout.rs`). Stops and labels never overlap and no track passes through an unrelated stop. The lane allocator, link channels and variant spurs are the new pieces.

## What Lattice needs to record

Today `lattice/map.json` holds capabilities with an outcome, a pillar, prerequisites and one of three states. The active frontier adds done predicates for one capability at a time. That is enough for a dependency drawing and not enough for this map. The map needs four more kinds of fact, each owned by the project, not by a view file:

| Fact | Purpose | Illustrative shape |
|---|---|---|
| Area | A product area in a tree | `{ "id": "ui.transport", "name": "Transport bar", "parent": "ui", "opens_at": "CAP-3" }` |
| Step | An ordered unit of work on an area's line | `{ "id": "transport.loop", "area": "ui.transport", "after": "transport.play", "capability": "CAP-9", "state": "uncommitted" }` |
| Blocker | Why a step cannot proceed and what clears it | `{ "step": "transport.tempo", "reason": "No capability crystallized yet", "cleared_by": "owner" }` |
| Variant | An implementation choice at a step | `{ "at": "arrange.render", "options": ["all at once", "per clip in mixer"], "chosen": "all at once", "status": "open" }` |

These shapes are illustrations for discussion, not adopted schemas. [Chapter 11](11-semantic-layer.md) describes how most of these facts are derived from git and GitHub, and how the AI captures the rest as it works. Adding them means extending Lattice's governed files, which needs an owner decision and the existing reconciliation process. Three constraints from chapter 02 still hold:

- Capability state stays the authority for settlement. A step's state can never settle its capability by itself.
- Uncommitted capabilities keep only their five fields. Planned steps for future work belong in a separate planning record and are drawn as dashed intent, not as commitments.
- Decisions, blockers and variants record who chose and when. A preview never changes the record.

## Repository intelligence

GitHub and git status are part of the map's foundation as an optional, read-only layer. The map reads them, attaches each fact to the stop it concerns and shows when it was read. It never writes to the repository or changes project state.

| Signal | Source | Drawn as |
|---|---|---|
| Step evidence | Commits whose trailers or message name the capability step, for example `Capability: CAP-5` with `Step: 3`, or `(CAP-5 step 3)` | "Done · commit" on the stop, with hashes and date |
| Unmerged work | Branch ahead/behind its base | A flag on the branch or project: "integration 12 ahead of main, no pull request" |
| Pull requests | Open, draft, merged, linked by branch or reference | On the stops they change |
| Checks | Workflow runs and their conclusions | Review attention when a check fails on a stop's evidence |
| Issues | Open issues linked to a step or capability | Blockers or review items, with the issue as source |
| Freshness | Time of the last successful read | Shown beside every repository fact |

**Evidence is not settlement.** When every step of a capability has commit evidence but Lattice still shows it active, the map raises a decision ("All 5 steps have commits · reconcile?") rather than marking it settled. A failing check on settled work raises review without rewriting history (chapter 02, "Settlement and evidence").

**Offline still works.** With no network or credentials, the repository layer reads "unavailable" with its last refresh time, and the map still shows the project's own record. No model is needed for any of this; it is matching, counting and graph traversal.

## Worked example

A synthetic audio editor, for illustration:

```
 Settle arrangement (needs a decision: all steps have commits)
   │
 Split at playhead ●            ⊖ Tempo & metronome (blocked: no capability yet)
 Edit menu & undo  ●            ┊
 Drag & copy clips ●            ○ Loop region ◄── needs Draggable playhead
 Draggable playhead●            ┊
 Clips at bars     ●──┄┄ ○ variant: render per clip   ● Play · stop · record
   ARRANGEMENT VIEW ╲              ╱ TRANSPORT BAR
                     ● Tangible ideas
                     ● Capture & audition
                       FRONT-END UI ╲
                                     ● Native lab ● macOS window ● Native host
                                       NATIVE APP ╲
                                                   ● Tonal & percussive
                                                   ● Phrase intelligence (inception)
                                                     CORE ENGINE
```

A returning contributor sees that the arrangement view's steps are all done by evidence and waiting for the owner to reconcile, that the transport bar's next step is ready and its later step is blocked for a stated reason, that an alternative render strategy is still open, and that a large body of commits is not yet on the main branch.

## Status of the prototype

On branch `lattice-chain`, `chain/` contains the shared Rust engine, its WebAssembly bindings and a read-only browser map that reads a real project's Lattice files. A disposable prototype renders the trunk-and-branch layout above, with live repository status, using the same engine. The area, step, blocker and variant records it uses are hand-written samples. Nothing in Lattice records them yet.

## Decisions to make

| Decision | Starting recommendation |
|---|---|
| Where do areas, steps, blockers and variants live? | Governed project files beside `map.json`, read by the same reader. Never a view file |
| How are future steps recorded without breaking the uncommitted-capability rule? | A separate planning record, drawn as dashed intent |
| How is a commit linked to a step? | A conventional tag in the commit message, with an explicit link record as the fallback |
| Which repository host first? | GitHub through the local `gh` CLI, read-only, with credentials left in the user's environment |
| How fresh must repository data be? | Manual refresh first, then event-driven reads for relevant changes (chapter 07) |
| Who can clear a blocker or choose a variant? | The same decision authority as any other owner question (chapter 07) |
