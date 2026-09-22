# scripts/app_prod.py

import subprocess


def main():
    subprocess.run([
        "gunicorn",
        "_perps.wsgi:application",
        "--bind", "0.0.0.0:8020",
        # Concurrency
        "--workers", "2",               # processes
        "--threads", "4",               # threads per worker

        # Fix worker timeout issue
        "--timeout", "60",              # increased from default 30s to 60s

        # Auto-restart workers to avoid memory leaks
        "--max-requests", "500",       # restart after 500 requests
        "--max-requests-jitter", "200",  # add randomness to avoid all restarting

        "--error-logfile", "-",    # "-" means stderr
        "--access-logfile", "-",   # "-" means stdout
        "--log-level", "info",         # optional: clearer logs
    ], check=True)
