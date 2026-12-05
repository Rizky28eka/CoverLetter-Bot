<div align="right">

**English** · [Bahasa Indonesia](README.id.md)

</div>

# Lamaran (CoverLetter-Bot) — AI Job Application Assistant

![Lamaran](docs/screenshots/landing.jpg)

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org) [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com) [![Gemini](https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev)

**Lamaran** is a web app that writes job application letters from your CV with **Google Gemini**, scores how well you match a vacancy, and keeps track of every application.

**Live:** [lamaran.hellobolo.id](https://lamaran.hellobolo.id)

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Repository structure](#repository-structure)
- [Author](#author)

## Features

**Applications**
- Track each job application with status, dates, notes and search.
- Fetch a job description from its URL, or paste it.

**AI documents (needs a Gemini API key)**
- Cover letters with a match score, strengths and gaps, in Indonesian or English.
- Thank-you emails, follow-up emails and CV suggestions.
- Edit the result, copy it, download PDF or DOCX, or send it through your own SMTP account.
- Optional backup keys, used when the previous key fails.

**Accounts**
- Separate data per user, applicant profile and CV upload (text PDF, up to 5 MB).
- Open registration or invite only, with an admin page.
- Daily AI limits per user and in total.

**Security**
- Hashed passwords (scrypt), SMTP passwords encrypted with AES-256-GCM, protection against server-side request forgery on job URLs, and rate limiting.

## Screenshots

Screenshots use **fictional demo data**. The interface is in Indonesian.

| Applications | Cover letter | Profile and CV | Mobile |
|---|---|---|---|
| <img src="docs/screenshots/dashboard.jpg" alt="Applications" width="240" /> | <img src="docs/screenshots/document.jpg" alt="Cover letter" width="240" /> | <img src="docs/screenshots/profile.jpg" alt="Profile" width="240" /> | <img src="docs/screenshots/mobile.jpg" alt="Mobile" width="130" /> |

## Architecture

```mermaid
flowchart LR
    B["Browser"] -- HTTPS --> N["Nginx"]
    N --> A["Next.js<br/>App Router, server actions"]
    A --> D[("PostgreSQL")]
    A --> G["Gemini API"]
    A --> S["User SMTP server"]
```

## Tech stack

| Layer | Technology |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Database | PostgreSQL, `pg`, SQL migrations |
| AI | Google Gemini (`@google/genai`) |
| Documents | `unpdf`, `pdf-lib`, `docx`, Nodemailer |
| Tests | Vitest, Playwright |

## Getting started

Requirements: Node.js 22+ and PostgreSQL.

```bash
git clone https://github.com/Rizky28eka/CoverLetter-Bot.git
cd CoverLetter-Bot
npm ci
cp .env.example .env
npm run migrate
npm run create-admin -- you@example.com
npm run dev
```

Fill in `.env` before running the migration. The app runs at http://localhost:3031.

## Configuration

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `APP_SECRET` | Encryption key for SMTP passwords (`openssl rand -hex 32`) |
| `APP_URL` | Public URL of the app |
| `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, … | Key from [Google AI Studio](https://aistudio.google.com/apikey) and optional backups |
| `GEMINI_MODEL` | Model name |
| `AI_DAILY_LIMIT`, `AI_GLOBAL_DAILY_LIMIT` | Daily AI requests per user and in total |
| `REGISTRATION_OPEN` | `0` for invite only (public page texts assume open registration) |
| `TEST_DATABASE_URL` | Database for browser tests |

## Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build:test && npm run test:e2e
```

Browser tests **erase** the database in `TEST_DATABASE_URL`, whose name must end in `_test`. Gemini and SMTP are faked, so no real key is needed.

## Deployment

The `deploy/` folder holds the setup used by the live site.

| Item | Location |
|---|---|
| Service | `deploy/lamaran.service` → `/etc/systemd/system/`, 127.0.0.1:3030, system user `lamaran` |
| Nginx | `deploy/nginx-lamaran.hellobolo.id.conf` |
| Backup | `deploy/backup.sh`, scheduled in `/etc/cron.d/lamaran-backup` → `/var/backups/lamaran/` |
| Secrets | `.env` (`root:lamaran`, mode 640) |

After a code change run `sudo deploy/update.sh`; after editing `.env` run `sudo systemctl restart lamaran`. Changing `APP_SECRET` makes stored SMTP passwords unreadable, so users must enter them again.

## Repository structure

```text
.
├── src/        App Router pages, components and server logic
├── db/         SQL migrations
├── scripts/    Migration and admin scripts
├── tests/      Unit and browser tests
├── deploy/     systemd, Nginx, backup and update
└── docs/       Design system and screenshots
```

## Author

**Rizky Eka Haryadi**  
[GitHub](https://github.com/Rizky28eka) · [LinkedIn](https://www.linkedin.com/in/rizky28eka/) · [Portfolio](https://heyeka.io)
