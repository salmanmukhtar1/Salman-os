# SALMAN.OS

### An Interactive Software Portfolio

[![Live Portfolio](https://img.shields.io/badge/Live%20Portfolio-Open%20SALMAN.OS-111827?style=for-the-badge)](https://salman-os-one.vercel.app/)

SALMAN.OS is a portfolio presented as a software operating environment. It is built with React, TypeScript, Vite, Redux Toolkit, and React Router.

The experience combines a desktop-style interface, application windows, keyboard navigation, configurable themes, and the NEURAL FLOW animated background.

## Technology

- React and TypeScript
- Vite
- Redux Toolkit
- React Router
- CSS-based design tokens and themes

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the automated tests |

## Project Structure

- Desktop shell (status bar, dock, home screens, intro): `src/components/desktop`
- Window frame and geometry: `src/components/windows`
- Applications: `src/features`, registered in `src/components/desktop/apps.ts`
- Window state: `src/store/slices/desktopSlice.ts`
- Animated background, NEURAL FLOW: `src/components/neural`

Routes open the matching window. On desktop, opening or closing windows adds no history entries. On mobile each application is a page, so back returns home.

### Keyboard Shortcuts

- `Ctrl+K` (or `Command+K` on Apple devices): search applications, repositories, and themes.
- `Ctrl+'` or `Ctrl+``: switch to the next window.
- `SYSTEM.SETTINGS`: view the complete shortcut list.

## NEURAL FLOW

The particle network behind the desktop draws on one canvas, outside React. It runs at up to 60 frames per second on the open desktop and 30 behind a window, stands still while the visitor types, and pauses when a window covers it. On slow devices it lowers its quality, then stops moving if that is not enough. Setting Motion to Reduce, or the device's own reduced-motion setting, shows a still picture instead.

To remove it, delete `<NeuralFlow />` and its import from `src/components/desktop/OperatingEnvironment.tsx`. The original background returns, and nothing else depends on it.

## Browser Storage

| Storage key | Contents |
|---|---|
| `salman-os:settings:v1` | Theme, motion, and contrast preferences |
| `salman-os:student_reg_form:v1` | Registrations saved in REGISTRATION.EXE |
| `salman-os:intro-seen:v1` | Session only: the startup intro has played |

The application stores the listed data in the browser. The repository list is fixed data in `src/features/projects/repositories.ts`, not a live GitHub connection.

## Design System

- Tokens and themes: `src/styles/tokens.css`
- Base element styles: `src/styles/base.css`
- UI components: `src/components/ui`
- Development-only component preview: run `npm run dev` and open `/design-system.html`.

The breakpoint is 768px: narrower is mobile, 768px and wider is desktop.

## Security

`npm run build` adds a Content Security Policy to `index.html` (see `vite.config.ts`). The policy and response headers are configured for the current static application. Any future API or analytics integration should be reviewed against those restrictions. `vercel.json` sends `frame-ancestors 'none'` and the other security headers as response headers.

## Deployment

The site is static files and is set up for Vercel. It needs no environment variables, server, or database. Builds use Node.js 24, set by `engines` in `package.json`.

1. Run `npm ci`, `npm run lint`, `npm test`, and `npm run build`. All must pass.
2. Commit and push to `main`. Vercel publishes what is on GitHub, not what is on your computer.
3. First time only: in Vercel, choose **Add New > Project** and import the GitHub repository. Keep the detected settings (framework Vite, output `dist`) and deploy. Do this after the push, because importing publishes `main` at once.
4. Open the site and check `/projects`, a refresh on `/terminal`, and a wrong address such as `/wrong`, which must show the 404 page.

After that, every push to `main` publishes a new version, and other branches get a preview address. To undo a release, use **Instant Rollback** in Vercel. The free plan can return to the previous release only. After a rollback, new pushes do not go live until you promote a deployment in Vercel.

`vercel.json` holds the routes, response headers, and caching:

- Each route in `src/app/router.tsx`, and each repository, needs a matching entry under `rewrites`. Vercel's patterns are case-sensitive, so they list both cases of every letter. `npm test` fails if a route or repository is missing.
- Any other address gets `404.html`, which the build copies from `index.html`.
- There is no caching rule: it would also apply to missing files. Browsers check with Vercel before reusing a file.
