"""One-off: Strapi students, results and comments → SQL for the Neon database.

    python3 -I scripts/migrate-strapi/students.py <strapi.sql> <strapi-json-dir> <out.sql> [admin-id ...]

<strapi.sql> is the plain `pg_dump` of the Strapi database, read for the users
and their bcrypt hashes (the REST API never returns them). Results and comments
come from the JSON export. Pass Strapi admin ids to also create lecturer
accounts for them (same email and password as their Strapi admin login).

The output holds password hashes: keep it out of git and delete it after use.
Run db/migrations first, then this file (scripts/db-migrate.mjs runs both).
"""

import json
import sys
from pathlib import Path


def copy_rows(dump, table):
    """Rows of `COPY public.<table> (...) FROM stdin;` as dicts."""
    lines = iter(dump.splitlines())
    for line in lines:
        if line.startswith(f"COPY public.{table} ("):
            columns = [c.strip().strip('"') for c in line.split("(", 1)[1].split(")", 1)[0].split(",")]
            break
    else:
        raise ValueError(f"{table} not found in dump")
    rows = []
    for line in lines:
        if line == "\\.":
            return rows
        values = [None if v == "\\N" else unescape(v) for v in line.split("\t")]
        rows.append(dict(zip(columns, values)))


def unescape(value):
    out, chars = [], iter(value)
    for ch in chars:
        if ch != "\\":
            out.append(ch)
            continue
        nxt = next(chars, "")
        out.append({"n": "\n", "t": "\t", "r": "\r", "\\": "\\"}.get(nxt, nxt))
    return "".join(out)


def lit(value):
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return repr(value)
    return "'" + str(value).replace("'", "''") + "'"


def insert(table, rows):
    if not rows:
        return ""
    columns = list(rows[0])
    values = ",\n".join("(" + ", ".join(lit(r[c]) for c in columns) + ")" for r in rows)
    names = ", ".join(f'"{c}"' for c in columns)
    return f'INSERT INTO "{table}" ({names}) VALUES\n{values};\n\n'


def main(dump_path, json_dir, out, *admin_ids):
    dump = Path(dump_path).read_text()
    load = lambda name: json.loads((Path(json_dir) / f"{name}.json").read_text())["data"]

    majors = {r["user_id"]: r["major_id"] for r in copy_rows(dump, "up_users_major_links")}
    users, accounts, ids = [], [], {}
    for u in copy_rows(dump, "up_users"):
        if u["blocked"] == "t":
            continue
        uid = f"strapi-{u['id']}"
        ids[u["id"]] = uid
        users.append({
            "id": uid,
            "name": u["full_name"] or u["username"],
            "email": u["email"].lower(),
            "email_verified": u["confirmed"] == "t",
            "created_at": u["created_at"],
            "updated_at": u["updated_at"],
            "username": u["username"],
            "nim": u["nim"] or "",
            "major_id": f"major-{majors[u['id']]}" if u["id"] in majors else "",
            "role": "student",
        })
        accounts.append({
            "id": f"credential-{uid}",
            "account_id": uid,
            "provider_id": "credential",
            "user_id": uid,
            "password": u["password"],
            "created_at": u["created_at"],
            "updated_at": u["updated_at"],
        })

    for a in copy_rows(dump, "admin_users"):
        if a["id"] not in admin_ids:
            continue
        uid = f"strapi-admin-{a['id']}"
        name = " ".join(filter(None, [a["firstname"], a["lastname"]]))
        users.append({
            "id": uid,
            "name": name,
            "email": a["email"].lower(),
            "email_verified": True,
            "created_at": a["created_at"],
            "updated_at": a["updated_at"],
            "username": a["username"] or a["email"].split("@")[0],
            "nim": "",
            "major_id": "",
            "role": "lecturer",
        })
        accounts.append({
            "id": f"credential-{uid}",
            "account_id": uid,
            "provider_id": "credential",
            "user_id": uid,
            "password": a["password"],
            "created_at": a["created_at"],
            "updated_at": a["updated_at"],
        })

    results = []
    for c in load("completeds"):
        a = c["attributes"]
        if str(a["idUser"]) not in ids:
            continue
        results.append({
            "user_id": ids[str(a["idUser"])],
            "modul_id": f"modul-{a['idModule']}",
            "total_score": float(a["Total_Score"]) if a["Total_Score"] is not None else None,
            "finished": bool(a["finish"]),
            "answers": json.dumps(a["Question"], ensure_ascii=False),
            "submitted_at": a["updatedAt"],
        })

    # Completed moduls stay closed on the new site too.
    completions = list({
        (r["user_id"], r["modul_id"]): {"user_id": r["user_id"], "modul_id": r["modul_id"], "finished_at": r["submitted_at"]}
        for r in results
        if r["finished"]
    }.values())

    comments, likes = [], []
    next_id = 1
    for c in load("comments"):
        a = c["attributes"]
        replies = [r for r in a["Reply"] if r["Content"] and r["idUser"] in ids]
        # Strapi let empty comments through; keep an empty one only for its replies.
        if a["idUser"] not in ids or not (a["Content"] or replies):
            continue
        parent = next_id
        comments.append({
            "id": parent,
            "modul_id": f"modul-{a['idModule']}",
            "user_id": ids[a["idUser"]],
            "parent_id": None,
            "content": a["Content"] or "",
            "created_at": a["publishedAt"],
        })
        likes += [{"comment_id": parent, "user_id": ids[l["idUser"]]} for l in a["Liked_User"] if l["idUser"] in ids]
        next_id += 1
        for r in replies:
            comments.append({
                "id": next_id,
                "modul_id": f"modul-{a['idModule']}",
                "user_id": ids[r["idUser"]],
                "parent_id": parent,
                "content": r["Content"],
                "created_at": r["Date"],
            })
            likes += [{"comment_id": next_id, "user_id": ids[l["idUser"]]} for l in r["Liked_User"] if l["idUser"] in ids]
            next_id += 1
    likes = list({(l["comment_id"], l["user_id"]): l for l in likes}.values())

    sql = "BEGIN;\n\n"
    sql += insert("user", users) + insert("account", accounts)
    sql += insert("legacy_result", results) + insert("modul_completion", completions)
    sql += insert("comment", comments) + insert("comment_like", likes)
    sql += f"SELECT setval('comment_id_seq', {max(next_id - 1, 1)});\n\nCOMMIT;\n"
    Path(out).write_text(sql)
    print(
        f"{len(users)} users ({len(admin_ids)} lecturers), {len(results)} results, "
        f"{len(completions)} completions, {len(comments)} comments, {len(likes)} likes → {out}"
    )


if __name__ == "__main__":
    main(*sys.argv[1:])
