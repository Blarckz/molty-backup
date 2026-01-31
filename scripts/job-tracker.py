#!/usr/bin/env python3
"""
Simple job tracker for video workflow.
Usage:
    python job-tracker.py list              # List all jobs
    python job-tracker.py add <name>        # Add new job
    python job-tracker.py status <id> <status>  # Update status
    python job-tracker.py done <id>         # Mark as done
"""

import sys
import json
import os
from datetime import datetime
from pathlib import Path

JOBS_FILE = Path.home() / "clawd" / "2nd-brain" / "content" / "video-jobs.json"

def load_jobs():
    if not JOBS_FILE.exists():
        return []
    with open(JOBS_FILE) as f:
        return json.load(f)

def save_jobs(jobs):
    with open(JOBS_FILE, 'w') as f:
        json.dump(jobs, f, indent=2)

def list_jobs():
    jobs = load_jobs()
    if not jobs:
        print("No jobs found.")
        return
    
    print(f"{'ID':<12} {'Status':<20} {'Name':<30} {'Created':<20}")
    print("-" * 82)
    for job in jobs:
        print(f"{job['id']:<12} {job['status']:<20} {job['name'][:30]:<30} {job['createdAt'][:19]}")

def add_job(name):
    jobs = load_jobs()
    new_job = {
        "id": f"job-{int(datetime.now().timestamp())}",
        "name": name,
        "status": "pending",
        "screenshots": [],
        "referenceOptions": [],
        "createdAt": datetime.now().isoformat()
    }
    jobs.append(new_job)
    save_jobs(jobs)
    print(f"Created job: {new_job['id']} - {name}")

def update_status(job_id, status):
    jobs = load_jobs()
    for job in jobs:
        if job['id'] == job_id:
            job['status'] = status
            job['updatedAt'] = datetime.now().isoformat()
            save_jobs(jobs)
            print(f"Updated {job_id} to '{status}'")
            return
    print(f"Job not found: {job_id}")

def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    
    cmd = sys.argv[1]
    
    if cmd == "list":
        list_jobs()
    elif cmd == "add" and len(sys.argv) >= 3:
        add_job(" ".join(sys.argv[2:]))
    elif cmd == "status" and len(sys.argv) >= 4:
        update_status(sys.argv[2], sys.argv[3])
    elif cmd == "done" and len(sys.argv) >= 3:
        update_status(sys.argv[2], "done")
    else:
        print(__doc__)

if __name__ == "__main__":
    main()
