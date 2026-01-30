# Self-Review Log

Format: [date] TAG: category | MISS: what went wrong | FIX: correction

---

## 2026-01-30

TAG: speed
MISS: Hot-patched gateway config while actively chatting, caused crash
FIX: Always warn user before config changes, use 5s+ delay, wait for natural pause

TAG: confidence
MISS: Assumed tryon-app src/ files existed without checking
FIX: Verify file existence before claiming something works

---
