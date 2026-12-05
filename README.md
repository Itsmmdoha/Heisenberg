# Heisenberg — Autonomous Web & VPS Security Auditor

**Team:** Team NoobDal  
**Competition:** Aethermind 2026 National Innovation Challenge (BRAC University Computer Club)  
**Track:** Industry and Enterprise Automation  
**UN SDG Alignment:** UN SDG 9, Target 9.1 (Resilient, affordable digital infrastructure for all)

> **Round 1 Compliance Notice:** Per Section 3.2 and Section 5.3 of the Aethermind 2026 Official Rulebook, this repository currently contains **only the static Round 1 frontend UI mockup and documentation**. No backend, database, or AI logic is included prior to December 11, 2026 at 12:00 PM.

## Overview

Heisenberg helps startups, SMEs, and enterprises in Bangladesh audit their infrastructure without needing a BDT 2.5L–18L+ manual penetration test:

1. **Submit Link (Agentic Web Scanner):** Verify domain ownership via DNS TXT record and audit every endpoint against OWASP Top 10+ vulnerabilities with plain-English remediation guides.
2. **One-Command VPS Auditor:** Run a single read-only command on a Linux VPS to inspect SSH hardening, firewall rules, open ports, Docker, Nginx, and file permissions, returning copy-paste hardening fixes in plain English.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Deploy directly to **Vercel**, **Netlify**, or **GitHub Pages** with zero environment variables required.

## AI & Third-Party Tools Disclosure (Rulebook Section 7.2)

- **UI Prototyping & Documentation:** Assisted with Google Gemini for Next.js/Tailwind frontend scaffolding and documentation drafting.
- **Pitch Video & Deck Assets:** AI voiceover (Google Text-to-Speech) and minimalist editorial illustrations generated for the Round 1 pitch video and Lean Canvas presentation.
- **Open-Source Frameworks:** Next.js, React, Tailwind CSS, TypeScript.

## License

Licensed under the [MIT License](./LICENSE).
