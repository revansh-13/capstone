# CLAUDE.md

Guidance for Claude Code (and any AI assistant) working in this repo.

## Project

A full-stack web app. See README.md for the current feature overview.

## Stack

- **Language:** TypeScript everywhere (frontend and backend)
- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Package manager:** npm
- **Testing:** TBD
- **Linting/formatting:** ESLint + Prettier

## Conventions

## Rules Learned (from FE-05 drill)

- Forms must validate all required fields before allowing submission — never 
  rely on partial validation (e.g. only checking email format while ignoring 
  empty name/message fields).
- Every form must announce validation errors to screen readers using 
  aria-live or aria-describedby, not just visual error text.
- Any new component that handles user input must ship with tests covering: 
  valid input, each required-field-empty case, and each stated validation 
  rule — written and run before the task is considered done.

### Commits

Use Conventional Commits (https://www.conventionalcommits.org/):
<type>(<optional scope>): <short summary>
Common types: feat, fix, docs, style, refactor, test, chore.

Examples:
- feat(auth): add login form validation
- fix(api): handle empty request body on /users
- chore: add .gitignore and license

### Code style

- Prefer functional components and hooks in React.
- Keep functions small and single-purpose.
- Type everything explicitly at module boundaries.
- No `any` unless justified with a comment.

### File structure
src/
├── client/     # React frontend
├── server/     # Express backend
└── shared/     # shared types/utilities

### Working with Claude Code

- Before large changes, outline a plan and confirm before writing code.
- Run lint/tests before considering a task done, once those scripts exist.
- Keep commits scoped to one logical change.

## Do not

- Do not commit .env files or secrets.
- Do not introduce new dependencies without a one-line justification.