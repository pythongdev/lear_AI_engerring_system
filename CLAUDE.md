# Lean AI Engineering System

## 1. Overview

**Product:** the sales and management system of one restaurant — counter, delivery, takeaway and
phone pre-orders over five sales channels, plus ingredients, people and finance. Facts:
`master_plan/shop-facts.md`.

This file holds the rules Claude Code and Codex share (Codex enters through `AGENTS.md`); read it every
session. It states **current rules and pointers only**: how a gate works lives in its script's header,
why a rule exists and what it replaced in `docs/decisions.md` (ADR-064, ADR-179). Every session pays for
every line, and Gate 1b is red above 20 000 bytes: replace a rule, never add its correction beside it.

**Ngôn ngữ trả lời.** Everything Claude or Codex tells the user — answers,
progress notes, questions, reports (§7.3, §7.4, §8), handoff notes the user will read — is in Vietnamese,
as plain connected prose: whole sentences joined by reason and consequence (what was done, why, what is
left, what the user does next), never clipped bullets, tables or bare codes. Use a list only when the
content is one. Content with a required form keeps it — the §6.1 block, commands, gate output as evidence,
links to open questions (§7.3), a work order's evidence table (`docs/prompt-guideline.md` §6) — between
sentences of prose. Every `U-XXX`, `F-XXX`, `T-XXX` named gets a few words saying what it is. This covers
messages to the user, not the language of documents, code or names.

**Explaining a problem: short first** — problem → cause → impact → brief context, a few sentences of prose.
More only when asked.

## 2. Source of Truth

One fact, one owner. If two files disagree, the owner below wins and the other is a bug to fix now.

| Fact | Owner |
|---|---|
| Shop facts: scope, channels, prices, flows, business rules | `master_plan/shop-facts.md` |
| Business rules, product behavior | `docs/product/`; which file owns which section: `docs/product/00-index.md` (owns no fact) |
| Open business questions | `docs/product/99-unknowns.md` |
| Architecture | `docs/product/1-system-design/architecture.md` |
| External dependencies and the degraded path of each | `docs/product/1-system-design/01-ranh-gioi-he-thong.md` |
| What **one selling day** is when adding money, charging moments, time source | `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` |
| Business invariants | `quality/invariants.md`; the layer protecting each and its reconcile query: `docs/product/1-system-design/03-bao-ve-invariant.md` |
| Architecture decisions (ADR) | `docs/decisions.md` |
| Data conventions, each a `QD-XX` with a check | `docs/product/2-db/01-quy-uoc-du-lieu.md` |
| Schema: tables, columns, types, constraints, foreign keys | **the migration wins** — `db/migrations/` (ADR-053). Intent and `I-0xx`/`YC-xx` mapping of each slice: the `luoc-do` files of `docs/product/2-db/`, listed in `docs/product/00-index.md`; a later slice adds a file, never overwrites. The two disagree ⇒ `F-XXX` |
| Migration order, each step's way back, repairing a broken migration, rebuilding from zero | `docs/product/2-db/07-thu-tu-migration.md` |
| Code conventions, each a `QC-XX` with a check: DBMS, stack, tests, folders, constraint names | `docs/product/2-db/10-quy-uoc-code.md` |
| API contract: endpoints, signatures, error shape and codes, refusal name → code | `docs/product/3-be/openapi.yaml`; reading and changing it: `docs/product/3-be/01-hop-dong-api.md`. **Contract beats code; a migration beats the contract on constraint names** (ADR-084) |
| Which role may use which door | `docs/product/3-be/02-vai-va-quyen.md` |
| The only price function and its test cases | `docs/product/3-be/03-ham-gia.md` |
| Routes, components, data source of each screen | `docs/product/4-fe/01-khung-fe.md`; measures ADR-102, UI stack ADR-100 |
| Static page designs — proposals with sample numbers, not a contract | `docs/product/4-fe/thiet_ke/` |
| State of **open** tasks, 30 newest done | `work/backlog.md` |
| Long description of a task | `work/backlog.md`; a phase or lane with its own file, and its plan (order, levels, gates): `work/backlog_index.md`; finished: `work/backlog_archive.md`, append only |
| Questions to the shop owner about admin, and the answers | `work/backlog_done/admin-questions.md` §3 |
| Scope of each task in flight | `work/scope/<ID>.txt`, one file per task, ignored by git (ADR-063) |
| Recurring problems, lessons | `work/findings.md` |
| Writing a prompt, backlog entry or work order; which AI, model and effort for what; judging a session | `docs/prompt-guideline.md` |
| How to change or review an FE page | `.claude/skills/fe-nhat-quan/SKILL.md` (owns no fact) |
| How to check LLM output | `quality/review-gate.md` |
| Risk levels, repo philosophy | `README.md` |
| Proposals that were **not** adopted | `work/proposals/`: nothing points at them, this table wins, one taken up becomes a task |

**Phase boundary** (ADR-035). A phase's folder is created with its first line of content, and its row
here changes in the same change. Until then no document may name what that phase will own, even
when every gate is green: Gate 1d catches common shapes only. A new **category** of
fact gets its row in the change that creates its owner. `docs/product.md` is the pre-split archive:
read no fact from it.

## 3. Working Rules

Pick the level (`README.md`) by what breaks if the change is wrong, not by the size of the diff. **Most
changes are L0 or L1.** L0 is *change → gate → done*: a typo, a mechanical rename. It is L1+ once it alters
behavior, a contract or data; escalate when being wrong reaches money, data or a published contract.

**Before the first edit, fit the session to the task** (ADR-180). Take level, model and effort from its backlog
row, else from `docs/prompt-guideline.md` §5; tell the user in one sentence what you understood and what done
looks like; compare with yourself (`echo $CLAUDE_EFFORT`). Too weak ⇒ the hard part goes to a stronger
subagent, or the user switches. Too strong for a long, clear task ⇒ subagent `thi-cong`. Otherwise do it here.
Asked for a backlog, write each entry as the prompt a fresh session runs from.

| Obligation | L0 | L1 | L2 | L3 | Enforced by |
|---|:--:|:--:|:--:|:--:|---|
| `./scripts/gate.sh` passes | ✓ | ✓ | ✓ | ✓ | Claude Stop hook; Codex runs it |
| Entry in `work/backlog.md` | — | ✓ | ✓ | ✓, split into L1/L2 | *self-discipline* |
| `work/scope/<ID>.txt` declared | — | ✓ | ✓ | ✓ | Gate 3 (partial) |
| Acceptance written *before* the change | — | ✓ | ✓ | ✓ | *self-discipline* |
| Regression test for the related invariant | — | — | ✓ | ✓ | Gate 1, if the test exists |
| ADR in `docs/decisions.md` | — | — | if a design choice was made | ✓ | *self-discipline* |
| Design reviewed before any code | — | — | — | ✓ | *self-discipline* |
| Diff reviewed by someone who did not write it | — | — | ✓ | ✓ | *self-discipline* |

A *self-discipline* row is what gets dropped first when context is full: re-read that column before an
L2+ task. Then, at every level:

1. **Context** — start from the brief (§7.1), then load only what the task needs: its backlog entry,
   the patterns in its scope file, the §2 owners it touches, the code and tests under those patterns.
   Touching `fe/` or `docs/product/4-fe/thiet_ke/` ⇒ load skill `fe-nhat-quan` before the first edit
   (Codex reads its `SKILL.md`).
2. **Focus** — one task per session, finished before the next; past 200k tokens, hand off and open a new one.
3. **Priority** (L1+) — the top unchecked item of *Ready* in `work/backlog.md` unless the user names
   another; an Open finding that blocks a Ready task goes first. Move the item to *In Progress* when
   you start.
4. **Scope** (L1+) — declare `work/scope/<ID>.txt` before the first edit and stay inside it; never edit
   another task's. If the task genuinely needs more, update your file and say so. Keep it through *Done*;
   the commit removes it (§6.2). One pattern per line: a path ending in `/` is everything under it, any
   other path exactly that file, and a leading `!` denies, beating every allow line.
5. **Never invent business truth** — an unclear business rule means stop and ask. If you cannot ask,
   record it and leave the behavior undecided (§4). This rule has no L0.
6. **Verify** — `./scripts/gate.sh` after every change (§5).
7. **Record durable facts** — a rule, decision or invariant found while working goes into its §2 owner,
   in that file's template, in the same change (§7.2).
8. **No ceremony documents** — no `.md` file nobody asked for. A new rule, hook or test only after the
   same problem has cost you twice (`quality/review-gate.md` → *Vòng phản hồi*).

## 4. Handling Unknowns

Never let implementation silently decide an open question. Route it, only if it has future value:

| Kind | Where | Format |
|---|---|---|
| Open business question | `docs/product/99-unknowns.md` | one bullet under `### Đang mở`: `U-XXX — question, who can answer, what is blocked` |
| Recurring problem or lesson | `work/findings.md` | `F-XXX`, template in that file |
| Choice between viable designs | `docs/decisions.md` | `ADR-XXX`, template in that file |

The brief reads **one bullet under `### Đang mở` = one open question**; written any other way it is
never seen. Shape contract: `docs/product/99-unknowns.md` → *Cách viết một câu ở đây*.

Take every new number from `./scripts/next-id.sh --take <T|ADR|F|U>`, never by reading a list.

## 5. Verification

`./scripts/gate.sh` runs these in order. Each script in `scripts/` owns its rule in its header; the
first nine only read files and run on every turn, documentation-only turns included.

| Gate | Script | Red when |
|---|---|---|
| 3 | `check-scope.sh` | a changed tracked file is outside the scope of every task *In Progress* (or unlisted, scope < 7 days old). Untracked is only a `NOTE`: put it in scope or delete it |
| 1b | `check-links.sh` | a pointer document names a path that does not open, or this file is too big |
| 1c | `check-doc-status.sh` | one ID has two states in two places |
| 1d | `check-phase-boundary.sh` | a phase document names what a later phase owns |
| 1e | `check-schema-names.sh` | `docs/product/2-db/` and `db/migrations/` name different tables |
| 1f | `check-write-paths.sh` | a backend write is not in exactly one write door |
| 1g | `check-api-contract.sh` | contract, code and migrations disagree, or the contract changed without a new version |
| 1h | `check-gin-imports.sh` | Gin is imported outside handlers, server and middleware |
| 1i | `reconcile.sh --codes` | an invariant has neither a reconcile query nor a valid exemption |
| 1 | `verify.sh` | format, vet, build, generated code, FE or QC rules fail; then the heavy parts below. Documentation-only turn: QC rules only |
| 7 | `check-commit-block.sh` | Claude hook only, once the rest is green: the turn hands over no §6.1 block, or one that leaves the task's scope |

**Heavy parts run once per content** (ADR-178): `fe` (`fe-check.sh`), `test` (every
`scripts/*.test.sh`), `be` (`be-check.sh`), `db` (`db-check.sh`). Content that passed, in any worktree,
is not run again. `./scripts/gate.sh` runs the parts this tree changed; `./scripts/gate.sh --full` every
part without a stamp — after a rebase or a merge; `./scripts/verify.sh --only be,db` the named ones.
Never call `be-check.sh` or `db-check.sh` directly: only `verify.sh` records the stamp and takes turns on
Docker (F-088).

**Green names what it did not check.** The gate's total line and the brief list every part still *CHƯA
KIỂM*. The Stop hook runs no heavy part: unchecked content blocks the turn once and names the command;
when it is not this turn's work, one sentence to the user is enough.

Every line at column 0 carries one label: `PASS` ran and passed · `FAIL` ran and failed · `SKIP` did
**not** run · `NOTE` does not block, read it. Gate output and the stamps `verify.sh` wrote are the only
evidence a change works; "I tested it" is not. Exceptions to 1b, 1c, 1d go in that gate's
`scripts/*.ignore` with a reason; a line that stops matching turns it red. Codex's direct run skips
Gate 7: check the block against §6.1 by hand. The gates no script runs — acceptance → evidence, diff red
flags, review per level, cold-context review — are in `quality/review-gate.md`.

## 6. Git

- **The repo is public** (ADR-181): no secret, no personal data in any commit.
- **Own worktree.** The shared branch is `P4A-01`: start and land there, never on `main`. A session
  that commits works in `../lean_wt/<lane>` on its own branch, as the main folder's index is shared
  (F-089), and comes back with: rebase, `./scripts/gate.sh --full`, `git merge --ff-only`.
- **Who does what.** Claude commits its own finished task once the gate is green and reports the hash.
  Codex never commits. Pushing and every deletion — files, branches, worktrees, stashes, containers,
  volumes — belong to the repo owner: hand over the command. Everything else runs without asking
  (`permissions.deny` in `.claude/settings.json`, `.codex/rules/no-delete-commit.rules`).
- **One task per commit**, never another session's work, never `--no-verify`. Subject
  `T-XXX: what changed`, imperative, ≤ 72 characters, in the language the change is written in; an
  L0 change without an ID drops the prefix. Body: one to three lines, why and the evidence, or none.

### 6.1 The commit block

Work its session does not commit is handed over ready to paste, asked for or not: at the end of every
task, and of the session for whatever is left.

```bash
git diff --name-only HEAD
git ls-files --others --exclude-standard

git reset -q
git add CLAUDE.md work/backlog.md
git commit -m "T-XXX: what changed" -m "Why it changed.
Verified: ./scripts/gate.sh green."
```

- List this task's files one by one from the first two commands — never `git add -A`, `.` or memory,
  never a scope file. One block per task, in commit order; no `#` comment, the owner's zsh runs it.
- Name work that is not yours, and files someone else staged (`git diff --cached --name-only`), and leave
  both alone: only the block's `git reset -q` unstages, never the session itself.
- A shared file (`work/backlog.md`, `Makefile`…) holding another task's uncommitted lines is split per
  task (`git update-index --cacheinfo`) and dry-run in a throwaway worktree. A block that stages prepared
  content opens with `set -e` and a guard on the `HEAD` it was built on; Gate 7b demands both (F-084):
  `test "$(git rev-parse HEAD)" = <sha> || { echo "HEAD đã đổi — xin dựng lại khối"; exit 1; }`

### 6.2 Git hooks

`./scripts/install-hooks.sh` installs them, once per clone; the brief warns while they are missing.
Their headers own the rules; a person's escape hatch is `git commit --no-verify`.

- `commit-msg` (Gate 8) refuses a subject that says nothing, repeats an earlier one, or names a task
  whose scope does not cover the staged files; and staged code without a stamp for exactly that content
  — run what it names, or give the reason in a body line `Chưa kiểm: <lý do>`.
- `pre-commit` (Gate 9) refuses staged files that are not all inside **one** task's scope.
- `post-commit` deletes `work/scope/<ID>.txt` once the task's row is ticked.

Two scripts only print until `--apply`: `./scripts/archive-done.sh` moves ticked, committed rows to *Done*,
descriptions and old rows to the archive; `./scripts/clean-up.sh` clears finished worktrees, branches and
scope files, and only the repo owner applies it.

## 7. Keeping the System Current

### 7.1 Start of session — the live brief

`./scripts/brief.sh` prints today's state: tasks, scope, findings, unknowns, decisions, commits, what is
checked at `HEAD`, uncommitted work. Claude gets it from the `SessionStart` hook, Codex runs it
(`AGENTS.md`); rerun it whenever the state may have moved. It only points: read a fact from its §2 owner,
and open the file it names when it cut a list (`→ ĐÃ CẮT`). Its dates come from git, so when it contradicts
what you believe, **the brief wins**: re-read that owner first. When it lists your scope file as not In
Progress and you are mid-task, move the task back.

### 7.2 During the session — record so the next one can trust it

Record at the moment of discovery, in the §2 owner, never in a note "to file later":

- **Date and attribution.** Every new or changed fact carries `YYYY-MM-DD` and who decided it.
- **What you were told ≠ what you inferred.** When the answer is shorter than the decision you need, the
  gap is your inference: it goes in the inference section, never in the log of what was confirmed (F-004).
- **"Exactly N" only when N is a decision.** Your own count is dated and invites the next one (F-003).
- **Follow the pointers.** After changing a fact, `grep -rn` for what referred to it; a pointer left
  behind is a bug in the same change.

### 7.3 End of session — hand off

Backlog, scope files and owners match reality, and nothing finished is left uncommitted without its §6.1
block. The final report says what is **still unresolved**, in the words the next session needs, and every
open thing it names — `U-XXX`, `GĐ-XXX`, `ADR-XXX`, `F-XXX`, `S-X`, a blocked task — links to the line in
its §2 owner, found with `grep -n` in the same turn:
`**U-022** — [docs/product/99-unknowns.md:61](docs/product/99-unknowns.md#L61)`

### 7.4 Claude Code and Codex

**Claude leads, Codex implements** (ADR-054). Claude owns every step where a
mistake costs money or invents business truth: picking the task and moving its status, level, Acceptance,
scope, design, ADRs, unknowns, `master_plan/shop-facts.md`, `quality/invariants.md`, the shop owner's
answers, review, integration, commit. Codex implements a work order inside its own worktree and scope,
runs the gate and reports with evidence; it never decides a business question, edits task status or those
owners, or commits, and an unclear rule stops that part and goes into the report. Claude integrates by
reading the real diff and rerunning the gate: a report is a claim, not evidence. While Codex is away,
subagents `thi-cong` and `duyet` take its place. How to hand over: `docs/prompt-guideline.md` §6. On an L0/L1
task the repo owner hands Codex directly, the owner leads (`AGENTS.md`).

**Working side by side** (ADR-052). One writer per working tree; a reviewer reads once the writer pauses at
a stable diff. Concurrent work uses separate worktrees, separate tasks and a named integrator. On taking
over, read the brief, the entry, the branch, `git status` and the diff: changes may be someone else's.
Handoff lives in the task's entry, never in per-tool memory: tool, reviewer or "not yet reviewed", branch
and base, files, checks and results, what is left, next action. How to review: `quality/review-gate.md` Gate
6; an opinion never changes business truth (§4).

## 8. Definition of Done

**L0**

- [ ] `./scripts/gate.sh` passes, and you read its total line (§5).
- [ ] You read your own diff.
- [ ] Any durable fact you hit is recorded in its owner (§2, §4, §7.2).
- [ ] Committed, or handed over as a paste-ready block (§6).

**L1 and up, additionally**

- [ ] Every Acceptance line maps to a named test, or to a manual run with real output pasted
      (`quality/review-gate.md` Gate 2), and the diff was checked against its red-flag table (Gate 4).
- [ ] Task ticked in `work/backlog.md`; backlog and scope file match reality (§7.3).
- [ ] Report: what changed, how it was verified, what is unresolved with links (§7.3).

**L2 and up, additionally**

- [ ] The related invariant in `quality/invariants.md` has a regression test, and you ran it yourself.
- [ ] Someone who did not write it reviewed the diff (`quality/review-gate.md` Gate 6): the other AI, or a
      fresh session. No exception for money, stored data or permissions.
