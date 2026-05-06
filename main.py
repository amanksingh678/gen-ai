import argparse
import os
import shutil
import signal
import subprocess
import sys
import time
from typing import Optional


def _which_or_die(cmd: str) -> str:
    resolved = shutil.which(cmd)
    if not resolved:
        raise SystemExit(
            f"Required command not found on PATH: {cmd}\n\n"
            f"- For backend: install python deps (including uvicorn)\n"
            f"- For frontend: install Node.js + npm\n"
        )
    return resolved


def _popen(
    *,
    args: list[str],
    cwd: str,
    env: dict[str, str],
) -> subprocess.Popen:
    # New process groups makes Ctrl+C shutdown much more reliable on Windows.
    creationflags = 0
    if os.name == "nt":
        creationflags = subprocess.CREATE_NEW_PROCESS_GROUP  # type: ignore[attr-defined]

    return subprocess.Popen(
        args,
        cwd=cwd,
        env=env,
        creationflags=creationflags,
    )


def _terminate_process(p: subprocess.Popen, name: str, timeout_s: float = 8.0) -> None:
    if p.poll() is not None:
        return

    try:
        if os.name == "nt":
            # Works only if the process is in a new process group.
            p.send_signal(signal.CTRL_BREAK_EVENT)  # type: ignore[attr-defined]
        else:
            p.send_signal(signal.SIGINT)
    except Exception:
        pass

    deadline = time.time() + timeout_s
    while time.time() < deadline:
        if p.poll() is not None:
            return
        time.sleep(0.1)

    try:
        p.terminate()
    except Exception:
        pass


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Run backend (FastAPI) + frontend (Vite) with one command."
    )
    parser.add_argument("--backend-port", type=int, default=8001)
    parser.add_argument("--frontend-port", type=int, default=5173)
    parser.add_argument("--backend-host", default="127.0.0.1")
    parser.add_argument("--frontend-host", default="127.0.0.1")
    args = parser.parse_args(argv)

    repo_root = os.path.abspath(os.path.dirname(__file__))
    backend_dir = os.path.join(repo_root, "backend")
    frontend_dir = os.path.join(repo_root, "frontend")

    # Ensure npm is callable on Windows.
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    _which_or_die(npm_cmd)

    env = os.environ.copy()
    env.setdefault("PYTHONUNBUFFERED", "1")

    backend_proc = None
    frontend_proc = None

    try:
        backend_proc = _popen(
            args=[
                sys.executable,
                "-m",
                "uvicorn",
                "main:app",
                "--reload",
                "--host",
                args.backend_host,
                "--port",
                str(args.backend_port),
            ],
            cwd=backend_dir,
            env=env,
        )

        frontend_proc = _popen(
            args=[
                npm_cmd,
                "run",
                "dev",
                "--",
                "--host",
                args.frontend_host,
                "--port",
                str(args.frontend_port),
                "--strictPort",
            ],
            cwd=frontend_dir,
            env=env,
        )

        while True:
            b = backend_proc.poll()
            f = frontend_proc.poll()
            if b is not None:
                return b
            if f is not None:
                return f
            time.sleep(0.25)
    except KeyboardInterrupt:
        return 0
    finally:
        if frontend_proc is not None:
            _terminate_process(frontend_proc, "frontend")
        if backend_proc is not None:
            _terminate_process(backend_proc, "backend")


if __name__ == "__main__":
    raise SystemExit(main())

