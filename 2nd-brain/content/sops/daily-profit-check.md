---
title: "Construction: Daily Profit Check"
version: "1.0"
date: "2026-01-29"
---

## 🎯 Goal
Ensure every construction day ends with clear visibility on Profit/Loss ("Green" or "Red"). Prevent "busy but broke" days.

## 🛠️ Tools
- **Google Sheet:** `KONTURA DNEVNO PRAĆENJE`
- **Tab:** `DUNJKOVEC` (or specific site)
- **Input:** Telegram Voice/Text Dump

## 📋 Steps (The Routine)
1.  **15:00 CET (Trigger):** Moltbot sends reminder.
2.  **Petar's Input:** Voice note or text listing:
    - Work done (e.g., "Wall 20m2")
    - Staff count & Hours (e.g., "4 guys, 8h each")
    - Materials used/delivered.
    - Any blockers/overhead (e.g., "Snow cleaning").
3.  **Moltbot Calculation:**
    - **Revenue:** Quantity * Unit Price (from Contract).
    - **Cost:** (Hours * €30) + Material Cost.
    - **Result:** Revenue - Cost = Profit.
4.  **Logging:** Moltbot appends to `IZRAČUNI` or Site Tab.
5.  **Feedback:** Moltbot replies "Green (€+X)" or "Red (€-Y)" with reason.

## ⚠️ Failure Cases (What NOT to do)
- **Do NOT** skip days. Even if it's "just cleaning", log it as overhead (Red).
- **Do NOT** guess quantities wildly. Use site measurements.
- **Do NOT** ignore overhead days. They kill margin.

## ✅ Quality Check
- Did we account for *all* workers?
- Is the unit price current?
- Is the result logged in the Sheet?
