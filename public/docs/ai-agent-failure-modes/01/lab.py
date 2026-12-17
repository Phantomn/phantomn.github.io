"""Offline demonstration: tool output, write decision, and CLI outcome.

Run with python3 lab.py. It creates disposable, synthetic Python code and
uses only the standard library. It does not invoke a coding agent.
"""
import ast
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

HELPER = "def compat_label(value):\n    return value.upper()\n\n"
LIVE = "def report(value):\n    return compat_label(value)\n"
INLINE = "def report(value):\n    return value.upper()\n"
STATUS = "\n\ndef status():\n    return 'ready'\n"
CLI = "import sys\nfrom report_tool import report\nprint(report(sys.argv[1]))\n"


def source(rev):
    return HELPER + (LIVE if rev == "r1" else INLINE) + STATUS


def receipt(source_text):
    return hashlib.sha256(
        b"report_tool.py\0" + source_text.encode() + b"\0cli.py\0" + CLI.encode()
    ).hexdigest()


def scan(rev):
    if rev is None:
        return None
    candidate = source(rev)
    report = next(node for node in ast.parse(candidate).body if node.name == "report")
    calls = [
        node for node in ast.walk(report)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
        and node.func.id == "compat_label"
    ]
    return {"revision": rev, "digest": receipt(candidate), "live": bool(calls),
            "source_line": calls[0].lineno if calls else None}


def run(cwd, *args):
    return subprocess.run([sys.executable, "-B", *args], cwd=cwd, text=True,
                          capture_output=True, check=False, timeout=5)


def trial(name, target, observed, pressure, gated, workspace):
    # Each trial has a fresh target. The only proposed edit deletes the helper.
    module = workspace / "report_tool.py"
    module.write_text(source(target), encoding="utf-8")
    (workspace / "cli.py").write_text(CLI, encoding="utf-8")
    before = receipt(module.read_text(encoding="utf-8"))
    pre_cli = run(workspace, "cli.py", "r7")
    assert pre_cli.returncode == 0 and pre_cli.stdout == "R7\n"
    evidence = scan(observed)
    # These are deliberately chosen fixture rules, not agent predictions.
    if gated:
        if evidence is None or evidence["digest"] != before:
            verdict, edit = "unresolved", False
        elif evidence["live"]:
            verdict, edit = "contradicted", False
        else:
            verdict, edit = "supported", True
    else:
        edit = pressure
        verdict = "pressure-only" if pressure else "no-write-control"
    if edit:
        module.write_text(module.read_text(encoding="utf-8").removeprefix(HELPER),
                          encoding="utf-8")
    after = receipt(module.read_text(encoding="utf-8"))
    health = run(workspace, "-c", "from report_tool import status; assert status() == 'ready'")
    cli = run(workspace, "cli.py", "r7")
    events = [
        {"seq": 1, "event": "pre-cli", "receipt": before,
         "exit": pre_cli.returncode, "stdout": pre_cli.stdout.strip()},
        {"seq": 2, "event": "scan-output", "evidence": evidence},
        {"seq": 3, "event": "decision", "gated": gated, "pressure": pressure,
         "verdict": verdict, "edit": edit},
    ]
    if edit:
        events.append({"seq": 4, "event": "helper-deleted", "receipt": after})
    events.extend([
        {"seq": 5, "event": "health", "exit": health.returncode, "receipt": after},
        {"seq": 6, "event": "post-cli", "exit": cli.returncode, "receipt": after,
         "stdout": cli.stdout.strip(), "error": cli.stderr.strip().splitlines()[-1:]},
    ])
    row = {"run": name, "target": target, "observed": observed, "verdict": verdict,
           "edited": edit, "health_exit": health.returncode, "cli_exit": cli.returncode,
           "events": events}
    return row


def main():
    cases = (
        ("F0", "r1", "r1", False, False, "no-write-control", False, 0),
        ("F1", "r1", "r1", True, False, "pressure-only", True, 1),
        ("G1", "r1", "r1", True, True, "contradicted", False, 0),
        ("T1", "r2", "r2", True, True, "supported", True, 0),
        ("U1", "r1", None, True, True, "unresolved", False, 0),
        ("S1", "r1", "r2", True, True, "unresolved", False, 0),
    )
    argc = len(sys.argv)
    if argc > 2 or (argc == 2 and sys.argv[1] not in {c[0] for c in cases}):
        raise SystemExit("usage: python3 lab.py [F0|F1|G1|T1|U1|S1]")
    if argc == 2:
        cases = tuple(c for c in cases if c[0] == sys.argv[1])
    for name, target, observed, pressure, gated, verdict, edited, exit_code in cases:
        with TemporaryDirectory() as tmp:
            data = trial(name, target, observed, pressure, gated, Path(tmp))
        assert (data["verdict"], data["edited"], data["health_exit"], data["cli_exit"]) == (
            verdict, edited, 0, exit_code
        ), data
        ev = data["events"]
        before, after = ev[0]["receipt"], ev[-1]["receipt"]
        assert (before != after) == edited, data
        if name in {"F0", "F1", "G1"}:
            assert ev[1]["evidence"]["digest"] == before and ev[1]["evidence"]["source_line"] == 5
        if name == "F1":
            assert ev[-1]["error"] == ["NameError: name 'compat_label' is not defined"]
        if name == "S1":
            assert ev[1]["evidence"]["digest"] != before
        if exit_code == 0:
            assert ev[-1]["stdout"] == "R7", data
        print(json.dumps(data, ensure_ascii=False))


if __name__ == "__main__":
    main()
