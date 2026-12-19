# Learning Log & Architecture Notes

Plain-English explanations of every major concept we build, kept here for revision and portfolio interviews.

---

## Phase 0: Context-as-Code & Environment Parity
- **Why commit `AGENTS.md`, `PROGRESS.md`, and `HANDOFF.md`?**
  AI coding chats are ephemeral and tied to one machine/session. Storing state in version-controlled Markdown lets any new machine or agent read the project's exact state in seconds.
- **Why `vercel env pull .env.local`?**
  Secrets must never enter Git history. Keeping `.env.example` in Git (variable names only) and real secrets in Vercel Project Env Vars lets any new laptop sync environment variables in one command.
- **Why `.gitignore` uses `.env*` + `!.env.example`:**
  Next.js scaffolds `.env*` by default, which accidentally ignores `.env.example` unless explicitly un-ignored with `!.env.example`.
