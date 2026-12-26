# Monovie Git and Release Rules

Activation: Model Decision

- Work from Git.
- Keep changes logically grouped.
- Before risky work, create a checkpoint or isolated worktree.
- Do not force-push or rewrite shared history unless explicitly instructed.
- Before release, inspect `git status` and the final diff.
- Production releases require a clean working tree unless the user explicitly approves otherwise.
- Commit messages should describe the user-visible or technical change.
- Never include secrets or generated credentials in commits.
