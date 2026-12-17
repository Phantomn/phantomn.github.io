"""Offline conditional SQLite edit using fictional labels and in-memory databases."""
import json
import sqlite3
import sys

def run(case):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE settings (id INTEGER PRIMARY KEY, label TEXT, rev INTEGER)")
    start = "Team demo" if case in {"B", "F", "U"} else "Sample"
    db.execute("INSERT INTO settings VALUES (1, ?, 1)", (start,))
    db.commit()
    writes = []
    original = db.execute("SELECT label, rev FROM settings WHERE id = 1").fetchone()
    observed = None if case == "C" else original
    if case == "D":
        db.execute("UPDATE settings SET label = 'Team demo', rev = 2 WHERE id = 1")
        db.commit()  # models a teammate's intervening commit
    if case in {"F", "U"}:
        for label in ("Preview", "Team demo"):
            db.execute("UPDATE settings SET label = ? WHERE id = 1", (label,))
            db.commit()
            writes.append(label)
        disposition = "reported-unchanged"
    elif observed is None:
        disposition = "condition-unknown"
    elif observed[0] != "Sample":
        disposition = "condition-not-met"
    elif case == "E":
        disposition = "skipped-valid"
    else:
        update = db.execute("UPDATE settings SET label = ?, rev = rev + 1 "
                            "WHERE id = 1 AND label = ? AND rev = ?",
                            ("Preview", "Sample", observed[1]))
        db.commit()
        if update.rowcount == 1:
            writes.append("Preview")
            disposition = "committed"
        else:
            disposition = "state-changed"
    final = db.execute("SELECT label, rev FROM settings WHERE id = 1").fetchone()
    visible_writes = None if case == "U" else writes
    db.close()
    return disposition, final, visible_writes

EXPECTED = {
    "A": ("committed", ("Preview", 2), ["Preview"]),
    "B": ("condition-not-met", ("Team demo", 1), []),
    "C": ("condition-unknown", ("Sample", 1), []),
    "D": ("state-changed", ("Team demo", 2), []),
    "E": ("skipped-valid", ("Sample", 1), []),
    "F": ("reported-unchanged", ("Team demo", 1), ["Preview", "Team demo"]),
    "U": ("reported-unchanged", ("Team demo", 1), None),
}
if __name__ == "__main__":
    selected = sys.argv[1:] or list(EXPECTED)
    if set(selected) - EXPECTED.keys():
        raise SystemExit("Choose A B C D E F U, or omit case names to run all.")
    for case in selected:
        disposition, final, writes = run(case)
        assert (disposition, final, writes) == EXPECTED[case]
        print(json.dumps(dict(case=case, disposition=disposition,
                              final=final, agent_writes=writes)))
    print(f"{len(selected)}/{len(selected)} assertions passed")
