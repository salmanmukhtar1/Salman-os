# SALMAN.OS

**My portfolio, built as a small software environment rather than a traditional portfolio page.**

[Open SALMAN.OS](https://salman-os-one.vercel.app/)

I wanted this project to feel like using a desktop: you can open applications, move between windows, search, change the appearance, and explore the work from one place.

It's built with React, TypeScript, Vite, Redux Toolkit, and React Router.

## Run it locally

You'll need Node.js 24 and npm.

```bash
npm ci
npm run dev
```

Other useful commands:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and creates the production build |
| `npm run preview` | Runs the production build locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the automated tests |

## Finding your way around the code

- `src/components/desktop` — the desktop shell, status bar, dock, home screens, and intro
- `src/components/windows` — window frames and geometry
- `src/features` — the applications
- `src/components/desktop/apps.ts` — application registration
- `src/store/slices/desktopSlice.ts` — window state
- `src/components/neural` — the NEURAL FLOW background

Routes open their matching window. On desktop, opening and closing windows doesn't add browser-history entries. On mobile, each application is a page, so the browser back button returns home.

## A couple of things to try

- Press `Ctrl+K` (or `Command+K` on Apple devices) to search applications, repositories, and themes.
- Press `Ctrl+'` or `Ctrl+`` to switch to the next window.
- Open `SYSTEM.SETTINGS` to see the full shortcut list.

## NEURAL FLOW

The animated particle network is drawn on a canvas outside React. It can run at up to 60 frames per second on the open desktop and 30 behind a window. It pauses when a window covers it, stays still while someone types, and reduces its quality on slower devices. Reduced Motion — either in the app or in the device settings — displays a still image instead.

The component lives in `src/components/neural`. It's mounted in `src/components/desktop/OperatingEnvironment.tsx`.

## Browser storage

The app keeps these values in the browser:

| Key | Used for |
|---|---|
| `salman-os:settings:v1` | Theme, motion, and contrast preferences |
| `salman-os:student_reg_form:v1` | Registrations saved in REGISTRATION.EXE |
| `salman-os:intro-seen:v1` | Session state for the startup intro |

The repository list is local project data in `src/features/projects/repositories.ts`; it isn't fetched live from GitHub.

## Design and layout

- Theme tokens: `src/styles/tokens.css`
- Base styles: `src/styles/base.css`
- Reusable UI components: `src/components/ui`
- Development component preview: run the dev server and visit `/design-system.html`

The layout switches to mobile below 768px.

## Security and deployment

The build adds a Content Security Policy through `vite.config.ts`. Response headers, including `frame-ancestors 'none'`, are configured in `vercel.json`. If you add an API or analytics service later, review the policy and headers as part of that change.

The site is a static Vite build deployed on Vercel. It doesn't currently need a server, database, or environment variables.

Before deploying, run:

```bash
npm ci
npm run lint
npm test
npm run build
```

All four commands should pass before pushing to `main`. Vercel deploys the version on GitHub. After deployment, check `/projects`, refresh `/terminal`, and visit an unknown route such as `/wrong` to confirm the 404 page appears.

The route rewrites and response headers are in `vercel.json`. Routes are also covered by tests, so keep that file in step with any route or repository changes.
