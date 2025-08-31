# Admin Portal: End-to-End Specification

A pragmatic, end‑to‑end spec for an internal admin that keeps the customer portal fast, accurate, compliant, and scalable. This document maps customer‑side features to admin capabilities, defines workflows, roles, metrics, and an implementation path.

## 1) Design Principles

- **Ops-first**: optimize for low handling time (LHT), clear queues, and bulk actions.
- **SLA-driven**: surfaces that respect KYC, pickup/return, and refund SLAs.
- **Single Source of Truth**: bookings, payments, KYC, and vehicle status come from one authoritative system.
- **Auditability & Compliance**: every sensitive change is logged with who/when/why.
- **Safety & Fraud Prevention**: layered verification, risk scoring, and exceptions workflow.

## 2) Information Architecture (Left Navigation)

- **Operations**
  - Dashboard
  - Today Board (Pickups • Returns • Overdues)
  - Bookings
  - Check‑in/Check‑out (QR Station)
  - Damage & Inspections
- **Identity & Users**
  - KYC Queue
  - Users
  - Blacklist / Risk Flags
- **Fleet**
  - Cars (grid & calendar)
  - Maintenance & Service
  - Registration/Insurance Expiry
- **Fines & Tolls (Darb/Salik)**
- **Commerce**
  - Payments & Refunds
  - Pricing & Inventory
  - Coupons & Promotions
- **Support**
  - Conversations (AI/Agent inbox)
  - Canned Replies & Templates
- **Content & Policy**
  - CMS (home banners, FAQs, policies)
  - Legal Docs & Contracts
- **Analytics**
  - Reports & Exports
  - Utilization & Revenue
- **System**
  - Roles & Permissions
  - Notification Settings
  - Integrations & Webhooks
  - Audit Log

## 3) Dashboard (What good looks like)

- **KPI Bar (Today/This week)**
  - Total Users, KYC Pending (and >SLA), Bookings Today, Expected Pickups, Expected Returns, Active Rentals, Payments Pending, Cars in Fleet, Available Now, Utilization %.
- **Alert Tiles**
  - Licenses expiring ≤30 days, Registration/Insurance expiring, Open disputes, Vehicles overdue return, Payment failures.
- **Activity Feed**
  - Structured events (created/approved/assigned/captured/refunded/damage noted) with link to entity and actor name.
- **Ops Map (optional)**
  - Live view of active rentals/branches with geofenced alerts.

## 4) KYC & Fraud Module

- **Statuses**: Not Submitted → Submitted → Auto‑screening → Pending Agent → Approved / Rejected / Resubmit Requested.
- **Queue View**
  - Columns: User • Submission age • Doc types • Face‑match score • OCR confidence • Risk score • Country • Attempts • SLA remaining.
  - Filters: Submission age, country, risk score, doc type, status. Bulk actions.
- **Detail View (side‑by‑side)**
  - Identity: Emirates ID (front/back), Driving License; extracted fields with OCR; mismatch highlights.
  - Face: selfie + doc portrait; face‑match score; liveness result.
  - History: all actions with timestamps.
- **Actions**: Approve, Reject (reason codes), Request Re‑upload (templated reasons), Add note, Flag user.
- **Automation Rules**
  - Auto‑approve when all: face‑match ≥ threshold, OCR ≥ threshold, residency match, no watchlist hits, license valid ≥ booking period.
  - Auto‑hold when: blurry/edge cases; document expired soon; country mismatch; repeated failures.
- **SLA timers**: color badges turn amber/red; auto‑notify supervisors if queue > threshold.
- **Fraud Signals**
  - Device fingerprinting, repeated card declines, mismatched IP/country, duplicate faces across accounts.

## 5) Booking & Rental Lifecycle

Inquiry → Reserved (soft hold) → Awaiting KYC → Awaiting Payment → Confirmed → Vehicle Prep → Ready for Pickup → On Trip → Return Due → Returned → Closed
                                        ↘ Cancelled / No‑show / Refunded

- **Bookings List**
  - Columns: Code • User • Car • Dates • Status • Amount • Payment state • KYC state • Risk • Created • SLA.
  - Quick actions: Approve/Decline, Capture/Refund, Assign vehicle, Send link to pay, Change dates, Add note, Chat.
- **Booking Detail**
  - Header: status badges; timer to next SLA.
  - Tabs: Timeline • Customer • Vehicle • Payment • Documents • Notes.
  - Actions: Generate agreement, Send for e‑sign, Assign/Swap car, Pre‑auth deposit, Start rental (scan QR), End rental (return workflow), Damage report, Charge extras (fuel, tolls, late fee).
- **Pickup (QR Station)**
  - Scan QR → show booking + KYC + payment + vehicle readiness.
  - Pre‑trip checklist: photos (auto time/location stamped), odometer, fuel level, accessories.
  - Customer e‑sign. Mark On Trip.
- **Return Workflow**
  - Post‑trip checklist; photo set; odometer; fuel; damages; auto‑compute extras.
  - Charge extras from deposit; partial/remaining refund; final invoice.

## 6) Fleet Management

- **Car Profile**: VIN • plate • make/model/year • trim • seats • transmission • color • mileage • status (Available/Reserved/Prep/On Trip/Service/Blocked).
- **Calendar View**: per car and fleet; drag‑to‑block dates for maintenance; show bookings; utilization heat map.
- **Maintenance & Service**
  - Schedules by mileage/time; reminders; job cards; parts; cost tracking.
  - Downtime impacts availability automatically.
- **Damage & History**
  - Photo timeline; annotated hotspots; estimated vs. charged; insurer claim linkage.
- **Registration & Insurance**
  - Expiry tracking; document store; alerts 30/15/7 days out.
- **Tolls & Fines (Darb/Salik)**
  - Import/Sync statements; automatic matching to bookings by time/plate; approve & charge flow; dispute handling.

## 7) Pricing & Inventory

- **Base Rates** by class and car.
- **Dynamic Rules**: seasonality, weekend/weekday, advance‑purchase, length‑of‑rental discounts.
- **Blackout Dates** & min/max rental days.
- **Price Overrides**: per booking or per vehicle window.
- **Deposits**: amounts by class; pre‑authorization timing.
- **Coupons & Promotions**: code, discount type, validity, usage cap, whitelist/blacklist vehicles; reporting.

## 8) Payments & Accounting

- **Gateways**: capture, void, refund; 3‑DS support.
- **Ledger (double‑entry)**: bookings, deposits, extras, refunds, adjustments; VAT treatment.
- **Invoices/Receipts**: PDF generation; per booking and monthly statements.
- **Aging & Reconciliation**: payouts vs. bookings, failed captures queue.

## 9) Support & Comms

- **Unified Inbox**: email • WhatsApp (via whatsapp‑web.js) • in‑app chat; link to entities.
- **Templates**: booking confirmed, KYC rejected w/ reasons, payment failed, pickup reminder, return reminder, thank‑you + review.
- **Proactive Triggers**: abandoned booking nudges, KYC nudge, overdue return alerts.

## 10) Analytics & KPIs

- **Core Metrics & Formulas**
  - Utilization % = (Days rented ÷ Total fleet days) × 100.
  - KYC SLA = median minutes from submit → decision.
  - Lead→Booking Conversion = bookings ÷ unique sessions with car detail view.
  - Revenue/Car/Day = total revenue ÷ (fleet size × days in period).
  - On‑time Pickup/Return % = on‑time events ÷ total events.
  - Damage Rate = bookings with damage ÷ closed bookings.
  - Refund Rate = refunded bookings ÷ paid bookings.
- **Reports**
  - Daily Ops, Weekly Finance, Monthly Fleet Health, Tolls/Fines, Campaign performance, Agent productivity.

## 11) Roles & Permissions (RBAC)

- **Owner**: all.
- **Ops Manager**: bookings, fleet, KYC, payments, reports.
- **KYC Agent**: KYC queue + users (no pricing/payments).
- **Fleet Manager**: cars, maintenance, damage.
- **Finance**: payments, refunds, invoices, ledger, reports.
- **Support Agent**: inbox, bookings read/write notes, templated comms.
- **Read‑only Auditor**: read + exports.
- Field‑level protections for PII (masking), and action‑level approvals for refunds > threshold.

## 12) Security & Compliance

- MFA for admin, IP allowlist (optional), device trust.
- Field‑level encryption for Emirates ID, license numbers.
- Signed URLs for document viewing; watermarking; view‑once for sensitive docs.
- Full Audit Log: before/after values, actor, IP, user‑agent.
- Data retention policy; export/delete workflows.

## 13) Automations & Background Jobs

- OCR & face verification queue; retry/backoff.
- Nightly: utilization snapshot, price recompute, expiring docs alerts.
- Real‑time webhooks: payment events, chat messages, KYC results, QR scans.
- Health checks & dead‑letter monitoring.

## 14) Data Model Overview (high‑level)

- **users** (id, name, email, phone, risk_score, status)
- **kyc_submissions** (user_id, status, scores, reasons, reviewed_by, reviewed_at)
- **documents** (user_id, type, storage_key, ocr_json, expiry, status)
- **face_checks** (user_id, liveness_score, match_score)
- **cars** (id, vin, plate, make, model, year, status, mileage, branch_id)
  - car_media, car_specs, car_status_history
- **bookings** (code, user_id, car_id, start, end, status, risk, channel)
  - booking_events (booking_id, type, meta, actor)
- **payments** (booking_id, amount, currency, method, state, txn_id)
  - deposits, refunds, invoices
- **maintenance_jobs** (car_id, type, due_mileage/date, cost)
- **tolls_fines** (car_id, booking_id?, type, amount, date, source, state)
- **damage_reports** (booking_id, car_id, photos[], estimate, final_charge)
- **pricing_rules**, **coupons**
- **conversations**, **messages**
- **audit_logs**, **notifications**

## 15) APIs & Webhooks (examples)

- `POST /admin/kyc/{id}/approve|reject`
- `POST /admin/bookings/{id}/assign-car`
- `POST /admin/bookings/{id}/capture` (payment/deposit)
- `POST /admin/rentals/{id}/start` (QR)
- `POST /admin/rentals/{id}/end` (return workflow)
- `POST /admin/tolls/import`
- **Webhooks**: `payments.updated`, `kyc.updated`, `chat.message`, `qr.scanned`.

## 16) Implementation Plan (4 Milestones)

- **M1 – Foundations**: RBAC, Audit Log, Dashboard KPIs (basic), Bookings list/detail, KYC queue, Cars list, Payments read‑only.
- **M2 – Operations**: Today Board, QR Station, Pickup/Return workflows, Damage reports, Maintenance calendar, Alerts.
- **M3 – Commerce**: Pricing rules, Coupons, Payment capture/refund + deposits, Invoices, Tolls/Fines ingestion & charging.
- **M4 – Analytics & Scale**: Reports/exports, Scheduled emails, Agent productivity, Risk scoring, API/webhooks hardening.

## 17) Admin UX Must‑haves

- Saved filters/views per role (e.g., "KYC >4h"), quick search (Cmd+/).
- Color‑coded badges for states; skeleton loaders; optimistic UI for actions.
- Bulk actions on lists; CSV/XLSX exports; print‑friendly booking summary.
- Sticky action bar on detail pages; keyboard shortcuts; inline field edits.

## 18) Monitoring & QA

- **Observability**: request logs, structured events, Sentry for FE/BE, uptime checks.
- **Quality Gates**: staging with seed data; e2e (Playwright) for KYC approve, booking capture, pickup/return; load test peak flows.

## 19) Launch Checklist (Ops Ready)

## 20) Nice‑to‑Have (Post‑launch)

- Dynamic pricing based on utilization & demand curves
- Loyalty tiers and referral tracking
- Telematics integration for live mileage/geo‑fencing alerts
- Dispute center w/ evidence packs & insurer export

### Notes on Your Current Admin (from screenshot)
You already have Dashboard, KYC Queue, Users, Cars. Next highest‑impact additions:
1. Bookings (with lifecycle + payments) and a Today Board.
2. QR Station for fast pickup/return.
3. Payments & Refunds with deposits and invoices.
4. Maintenance + Damage modules.
5. Tolls/Fines ingestion & charge flow.
6. Audit Log and Roles/Permissions.
