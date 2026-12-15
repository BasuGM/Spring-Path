# SpringPath

[![SpringPath CI](https://github.com/BasuGM/Spring-Path/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Spring-Path/actions/workflows/nextjs.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-111111?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-0F766E?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)

**From frontend specialist to React + Java full-stack engineer.** Plan a week of study, build three portfolio projects and collect evidence for a November 2027 career goal.

[Open SpringPath](https://basugm.github.io/Spring-Path/) · [Explore the screens](#screens) · [Run locally](#quick-start) · [Architecture](#architecture)

![SpringPath Overview showing a pinned backend task, weekly capacity and progress across seven engineering tracks](docs/images/overview.jpg)

**Overview** · Pin one task and adjust your weekly capacity to see how much study time remains. The forecast covers 613 estimated hours across six phases. Workplace delivery and waiting time are outside the estimate.

> Screenshots use fictional sample progress. Your workspace starts empty and saves changes in this browser.

## Quick start

Use Node.js 22 and npm. No database or account is required.

```sh
git clone https://github.com/BasuGM/Spring-Path.git
cd Spring-Path
npm ci
npm run dev
```

Open [development mode](http://localhost:3000). For a production preview, run `npm run build` followed by `npm run preview` and visit [the static export](http://127.0.0.1:8767/).

## Screens

### Roadmap · 39 tasks

Find a task by ID, filter by engineering track and check the definition of done. Each task connects to the projects and resume claims it supports.

![Expanded Java concurrency task with acceptance criteria, related evidence and notes](docs/images/roadmap.jpg)

### Skills · 37 self-assessments

Rate each skill from unassessed to demonstrated. Completing a task leaves skill ratings unchanged.

![Frontend proficiency indicators and individual assessment controls](docs/images/skills.jpg)

### Projects · Three engineering builds

Trace a payment through **LedgerLoop**, benchmark **Gridline** and test tenant isolation in **Gatekeep**. Each project draws its progress from shared roadmap milestones.

![LedgerLoop architecture from Next.js through a PostgreSQL outbox to Kafka and reconciliation](docs/images/projects.jpg)

### Evidence · 15 claims

Compare 12 workplace and three portfolio targets with actual results. A verified claim needs a supporting note. Local benchmarks can support a portfolio claim but cannot establish customer adoption or production impact.

![Approval workflow target, evidence path, linked tasks and editable evidence notes](docs/images/evidence.jpg)

## Architecture

SpringPath runs in the browser. Java, Spring Boot and Kafka appear in the curriculum and portfolio designs. The tracker itself ships as static files.

```mermaid
flowchart LR
  A[Typed curriculum] --> B[Next.js static export]
  B --> C[Five React views]
  C -->|User edits| D[Zustand store]
  D <--> E[(Browser localStorage)]
  D --> F[Progress and pace calculations]
  A --> F
  F --> C
  G[JSON backup] --> H[Zod validation and confirmation]
  H --> D
  D -->|Export| G
```

### How progress is counted

```mermaid
flowchart TD
  A[Update a record] --> B{Record type}
  B -->|Task| C{Done?}
  C -->|Yes| D[Credit phase, track and linked projects]
  D --> E[Subtract estimated hours]
  C -->|No| F[Keep full estimated hours]
  E --> G[Recalculate study weeks]
  F --> G
  B -->|Skill| H[Update proficiency summary]
  B -->|Claim| I{Verified with a nonblank note?}
  I -->|Yes| J[Count as user verified]
  I -->|No| K[Exclude from verified total]
```

## Stack

| Area | Tools |
| --- | --- |
| Application | Next.js App Router, React, strict TypeScript |
| Interface | Tailwind CSS, Radix Dialog, Lucide, locally bundled Plus Jakarta Sans |
| State and validation | Zustand, Zod, versioned localStorage |
| Testing | Vitest, Playwright, axe-core |
| Delivery | Node.js 22, GitHub Actions, GitHub Pages |

## Backups and privacy

Use **Manage data → Export progress** before changing browser, domain or port. Import previews a validated backup and asks before replacing progress. Keep backups private and record only sanitized references. Storage is plaintext, local to the browser origin and shared across paths on that origin. Clearing site data removes progress.

## Verification and deployment

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run build
npm run preview
```

In another terminal, run `npm run test:ci` for Chromium interactions and `node qa/edges.mjs` for edge cases. Generate the fresh and populated screenshot matrix with `node qa/screens.mjs`. Use `python3 qa/sheets.py` with Pillow for contact sheets. Run `node qa/gallery.mjs` against the same preview to refresh the five README images using isolated sample progress.

[SpringPath CI](.github/workflows/nextjs.yml) verifies both the root export and the GitHub Pages project path on pull requests and pushes to main. Once both checks pass on main, the deploy job publishes the tested project-path artifact. Select **GitHub Actions** as the Pages source in repository settings.

For a project-path preview, set `BASE_PATH=/Spring-Path` in both build and preview environments. The [curriculum](lib/content.json) and [calculation rules](lib/model.ts) are versioned separately from personal progress.
