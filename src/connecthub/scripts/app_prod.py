# scripts/app_prod.py

import subprocess


def main():
    subprocess.run([
        "gunicorn",
        "_connecthub.wsgi:application",
        "--bind",
        "0.0.0.0:8010"

        # Concurrency
        "--workers", "2",               # processes
        "--threads", "4",               # threads per worker

        # Auto-restart workers to avoid memory leaks
        "--max-requests", "20",       # restart after 1000 requests
        "--max-requests-jitter", "200",  # add randomness to avoid all restarting

        "--error-logfile", "-",    # "-" means stderr
        "--access-logfile", "-",   # "-" means stdout
        "--log-level", "info",         # optional: clearer logs
    ], check=True)
