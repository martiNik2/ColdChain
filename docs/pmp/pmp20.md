# PMP 20: Monitoring, Control, and Closure

## Purpose & Scope
This document defines how ColdChain tracks delivery across Sprints 1–3, controls scope/quality/schedule changes, and executes formal project closure and handover.

## Monitoring & Reporting Cadence
- The product and sprint backlog is available on github projects, and the team can see what is in progress and what is done
- the team will use Planned Value (PV), Earned Value (EV), Actual Cost (AC), Schedule Performance Index (SPI), and Cost Performance Index (CPI) alongside test pass rates and open defect counts to adjust the plan and understand the schedule placement
- Technical & Operational Telemetry
  - CI Gate Health: GitHub Actions `backend-tests` (unit + Postgres 17 integration tests) and `frontend-tests` (Vitest) required on PRs to `dev` and `main`.
  - Runtime Health: Container status (`docker compose ps`), API/Nginx/Keycloak/DB logs, and database integrity checks.

## Control Processes
- Change Control Log: The change control for the app is documented in the ADR, and in the other documents, and possibly commits
- Quality & Release Gate: No merge to `dev`/`main` without green required status checks; regressions found post-merge trigger a hotfix entry and follow-up test case.

## Closure & Handover Criteria
- Scope & Deliverables Verification: All Sprint 1–3 deliverables merged, CI green, and documentation updated (`README.md`, handover runbook, PMP docs).
- Sponsor Acceptance: Formal sign-off confirming functional requirements, cold-chain shipment/logger workflows, and operational readiness.
- System & VM Handover: Full control transferred (VM/SSH access, `.env` rotation procedure, Docker Compose stack, Keycloak realm export, DB backup/restore verification).
- Lessons Learned: Document what worked (e.g., ephemeral Postgres 17 in CI, transaction-scoped test cleanup) and what to improve (e.g., earlier edge-case/422 test coverage, stricter fixture scoping).
- Project Closure Report: Final summary of schedule/cost variance, unresolved risks/tech debt, support ownership, and archival link.