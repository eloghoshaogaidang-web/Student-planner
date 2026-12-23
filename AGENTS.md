# Project collaboration notes

- Before editing, inspect the current files and run `git status --short` and `git diff` so recent work from the user or another coding assistant is visible.
- Treat the files on disk as the current source of truth. Do not rely on earlier chat descriptions when they conflict with the repository.
- Read `PRODUCT.md` before proposing major product or feature changes; keep new work aligned with its working direction and principles.
- Preserve existing uncommitted changes. Do not reset, clean, stash, or overwrite work unless the user explicitly asks.
- Make focused changes that fit the existing Laravel, React, Inertia, TypeScript, and Tailwind setup.
- Keep the interface modern, simple, intuitive, and responsive on phones and desktops. Prefer the smallest useful feature and avoid adding visual or workflow complexity without a clear need.
- After editing, summarize the files changed and explain how the user can view the result.
