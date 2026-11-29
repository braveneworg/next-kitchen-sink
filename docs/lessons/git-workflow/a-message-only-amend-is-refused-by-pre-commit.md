# A commit message stated a version nobody had checked — and could not be amended

**Date:** 2026-11-29
**Category:** git-workflow

## What happened

A dependency sweep left one advisory open: `minimatch` 10.2.6, held in place by
the `eslint` peer of the two lint plugins. The commit message explained why:

```
only eslint >=10.16 accepts minimatch 11.
```

The only thing that had been looked up was `eslint@latest`, which was 10.16.0
and depends on `minimatch ^11.0.5`. "Latest accepts it" had been written down as
"nothing earlier does". Walking the versions took one loop and gave a different
answer — 10.15.0 is the first:

```
eslint@10.14.0 minimatch ^10.2.6
eslint@10.15.0 minimatch ^11.0.5
eslint@10.16.0 minimatch ^11.0.5
```

Correcting the message then failed:

```
$ git commit --amend -F message.txt
🚫 No staged changes to commit.
   Stage your changes before committing.
husky - pre-commit script failed (code 1)
```

## Why

The claim: a commit body is read later as a record of what was established, by
someone deciding what to upgrade next. A boundary in it ("from X on", "only
above Y", "the first release that…") is a statement about every version on the
other side of it. One data point at `latest` supports "X works", never "X is
where it starts".

The amend: `.husky/pre-commit` refuses to run with an empty index
(`git diff --cached --name-only` prints nothing). git passes the hook no
arguments, so it cannot tell a message-only amend from a commit with nothing
in it, and an amend that changes only the message stages nothing. `--no-verify`
is forbidden by `AGENTS.md`.

## The rule

- Before a commit message, PR body or lesson states where a behaviour begins or
  ends, check both sides of the line — the version named and the one before it.
  If only one point was checked, write that: "10.16.0 accepts it".
- To reword an **unpushed** commit here, put its changes back in the index and
  commit again, so the hook has something to gate:

  ```bash
  git reset --soft HEAD~1         # tree and index keep the commit's changes
  git commit -F message.txt       # pre-commit and commitlint run as usual
  ```

  Never do this to a commit that has been pushed; that needs a follow-up commit
  instead.

## Generalisation

The prose around a change gets less scrutiny than the change, and outlives it:
the gate proves the lockfile installs and the tests pass, and nothing proves the
sentence explaining them. Hold a claim in a message to the standard of the diff
it describes — if it was not run, it is a guess, and should read like one.
