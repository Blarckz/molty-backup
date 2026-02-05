# OLDER_FILES

This directory contains deprecated scripts and files that have been replaced with newer versions.

## Organization

Files are organized by feature/system:

- `instagram-trackers/` - Older IG tracking scripts replaced by browser-based version
- *More will be added as systems are updated*

## Purpose

This directory exists to:

1. Keep the main scripts folder clean
2. Prevent running outdated versions accidentally 
3. Maintain history for reference
4. Clearly identify what's current vs. deprecated

## Procedure

When creating a new version of a script/system:

1. Copy the old version here (preserving folder structure)
2. Replace the original with a stub containing:
   ```
   # DEPRECATED - Use [new system] instead
   # Original moved to OLDER_FILES/[path]
   # [date]
   ```
3. Update any cron jobs or references to use the new version

DO NOT delete files from the main scripts directory without leaving a stub - this prevents confusion about missing files.