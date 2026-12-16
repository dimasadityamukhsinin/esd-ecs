"""One-off: turn the Strapi JSON export into a Sanity import file.

    python3 -I scripts/migrate-strapi/content.py <strapi-json-dir> <out.ndjson>
    npx sanity dataset import <out.ndjson> production --replace

Assets are referenced by their Cloudinary URL (`_sanityAsset`); the Sanity CLI
downloads and uploads them during the import. Delete this folder once the
migration is done.
"""

import hashlib
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

HIGHLIGHT = re.compile(r"color:\s*hsl\(\s*240")
MARK_TAGS = {"strong": "strong", "b": "strong", "em": "em", "i": "em", "u": "underline", "sub": "sub"}


def key(*parts):
    return hashlib.sha1("/".join(map(str, parts)).encode()).hexdigest()[:12]


class PortableText(HTMLParser):
    """The handful of tags CKEditor produced here → Portable Text blocks."""

    def __init__(self, seed):
        super().__init__(convert_charrefs=True)
        self.seed = seed
        self.blocks = []
        self.marks = []  # stack of mark names or None (tags without a mark)
        self.block = None
        self.lists = []
        self.table = None  # list of rows, a row is a list of (text, all_bold)
        self.cell = None
        self.cell_bold = True

    # -- blocks -------------------------------------------------------------
    def open_block(self, style="normal"):
        self.close_block()
        self.block = {"_type": "block", "style": style, "markDefs": [], "children": []}
        if self.lists:
            self.block["listItem"] = self.lists[-1]
            self.block["level"] = len(self.lists)

    def close_block(self):
        if not self.block:
            return
        children = self.block["children"]
        text = "".join(c["text"] for c in children)
        if text.strip():
            children[0]["text"] = children[0]["text"].lstrip()
            children[-1]["text"] = children[-1]["text"].rstrip()
            self.block["children"] = [c for c in children if c["text"]]
            n = len(self.blocks)
            self.block["_key"] = key(self.seed, n)
            for i, c in enumerate(self.block["children"]):
                c["_key"] = key(self.seed, n, i)
            self.blocks.append(self.block)
        self.block = None

    # -- parser hooks -------------------------------------------------------
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "table":
            self.close_block()
            self.table = []
        elif self.table is not None and tag == "tr":
            self.table.append([])
        elif self.table is not None and tag in ("td", "th"):
            self.cell, self.cell_bold = "", True
        elif tag in ("ul", "ol"):
            self.close_block()
            self.lists.append("bullet" if tag == "ul" else "number")
        elif tag == "p" or tag == "li":
            self.open_block()
        elif re.fullmatch(r"h[1-6]", tag):
            self.open_block("h3")
        elif tag == "br":
            self.text("\n")
        elif tag in MARK_TAGS:
            self.marks.append(MARK_TAGS[tag])
        elif tag == "span":
            self.marks.append("highlight" if HIGHLIGHT.search(attrs.get("style") or "") else None)

    def handle_endtag(self, tag):
        if tag == "table":
            rows = [r for r in self.table if any(text.strip() for text, _ in r)]
            n = len(self.blocks)
            self.blocks.append({
                "_type": "table",
                "_key": key(self.seed, "table", n),
                "headerRow": bool(rows) and all(bold for _, bold in rows[0]),
                "rows": [
                    {"_type": "row", "_key": key(self.seed, n, i), "cells": [text.strip() for text, _ in r]}
                    for i, r in enumerate(rows)
                ],
            })
            self.table = None
        elif tag in ("td", "th") and self.cell is not None:
            self.table[-1].append((self.cell, self.cell_bold and bool(self.cell.strip())))
            self.cell = None
        elif tag in ("ul", "ol"):
            self.close_block()
            self.lists.pop()
        elif tag in ("p", "li") or re.fullmatch(r"h[1-6]", tag):
            self.close_block()
        elif tag in MARK_TAGS or tag == "span":
            if self.marks:
                self.marks.pop()

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data.replace("\xa0", " ")
            if data.strip() and "strong" not in self.marks:
                self.cell_bold = False
        elif self.table is None:
            self.text(data)

    def text(self, data):
        data = data.replace("\xa0", " ")
        if not data:
            return
        if not self.block:
            if not data.strip():
                return
            self.open_block()
        marks = sorted({m for m in self.marks if m})
        children = self.block["children"]
        if children and children[-1]["marks"] == marks:
            children[-1]["text"] += data
        else:
            children.append({"_type": "span", "text": data, "marks": marks})

    def close(self):
        super().close()
        self.close_block()
        return self.blocks


def portable(html_text, seed):
    parser = PortableText(seed)
    parser.feed(html_text or "")
    return parser.close()


def media_url(media):
    data = (media or {}).get("data")
    return data and data["attributes"]["url"]


def image(media, alt="ESD in ECS"):
    url = media_url(media)
    return url and {"_type": "image", "_sanityAsset": f"image@{url}", "alt": alt}


# -- questions ---------------------------------------------------------------
NO_SPACE_BEFORE = re.compile(r"^[,.;:!?)]")


def sentence(segments):
    out = ""
    for seg in segments:
        text = f"[{seg['Content'].strip()}]" if seg["Answer"] else seg["Content"].strip()
        if out and not NO_SPACE_BEFORE.match(text):
            out += " "
        out += text
    return out


def grouped(segments):
    """Strapi stored a sentence as rows sharing a Name (drop-1, essay-3…)."""
    groups = {}
    for seg in segments:
        groups.setdefault(seg["Name"], []).append(seg)
    return groups


def question(c):
    kind = c["__component"]
    if kind == "editor.drag-and-drop":
        return {
            "_type": "dragAndDropQuestion",
            "point": c["Point"],
            "words": [d["Content"].strip() for d in c["Drag"]],
            "sentences": [sentence(g) for g in grouped(c["Drop"]).values()],
        }
    if kind == "editor.essay":
        return {
            "_type": "typedBlanksQuestion",
            "point": c["Point"],
            "sentences": [sentence(g) for g in grouped(c["Question"]).values()],
        }
    if kind in ("editor.fill-in-the-blank", "editor.fill-in-the-blank-right-answer"):
        return {
            "_type": "wordTableQuestion",
            "point": c["Point"],
            "label": c.get("Verb"),
            "inputSide": "left" if kind == "editor.fill-in-the-blank" else "right",
            "rows": [
                {"_type": "row", "_key": key("row", r["id"], kind), "prompt": r["Question"].strip(), "answer": r["Answer"].strip()}
                for r in c["question_and_answer"]
            ],
        }
    if kind == "editor.arrange":
        return {
            "_type": "numberOrderQuestion",
            "point": c["Point"],
            "items": [
                {"_type": "item", "_key": key("item", i["id"]), "text": i["Content"].strip(), "position": i["Number"]}
                for i in c["Arrange"]
            ],
        }
    if kind == "editor.stack-with-drag-and-drop":
        groups = grouped(c["Drop"])
        ordered = sorted(groups, key=lambda name: int(name.split("-")[1]))
        return {
            "_type": "orderAndFillQuestion",
            "pointOrder": c["Point_Stack"],
            "pointBlanks": c["Point_Drop"],
            "words": [d["Content"].strip() for d in c["Drag"]],
            "sentences": [sentence(groups[name]) for name in ordered],
        }
    raise ValueError(f"Unknown component {kind}")


def block(c, modul_id):
    kind = c["__component"]
    seed = (modul_id, kind, c["id"])
    if kind == "editor.content":
        out = {"_type": "contentBlock", "body": portable(c["Content"], seed)}
    elif kind == "editor.youtube":
        out = {"_type": "youtubeBlock", "url": c["Youtube"].strip()}
    elif kind == "editor.audio":
        out = {"_type": "audioBlock", "file": {"_type": "file", "_sanityAsset": f"file@{media_url(c['Audio'])}"}}
    else:
        out = question(c)
    out["_key"] = key(*seed)
    return out


def modul_doc(m):
    a = m["attributes"]
    sections = []
    for c in a["Editor"]:
        if c["__component"] == "editor.title":
            sections.append({
                "_type": "modulSection",
                "_key": key(m["id"], "section", c["id"]),
                "title": c["Content"].strip(),
                "description": (c.get("description") or "").strip() or None,
                "assessment": bool(c.get("assessment")),
                "blocks": [],
            })
        else:
            sections[-1]["blocks"].append(block(c, m["id"]))
    major = (a["major"] or {}).get("data")
    return {
        "_id": f"modul-{m['id']}",
        "_type": "modul",
        "title": a["Title"].strip(),
        "slug": {"_type": "slug", "current": a["Slug"]},
        "major": major and {"_type": "reference", "_ref": f"major-{major['id']}"},
        "deadline": a["Assignment_Deadline"],
        "shortDescription": a.get("Short_Description"),
        "thumbnail": image(a["Thumbnail"], a["Title"]),
        "sections": sections,
    }


def main(src, out):
    src = Path(src)
    load = lambda name: json.loads((src / f"{name}.json").read_text())["data"]
    docs = []

    for major in load("majors"):
        docs.append({"_id": f"major-{major['id']}", "_type": "major", "name": major["attributes"]["Name"]})

    for m in load("moduls"):
        docs.append(modul_doc(m))

    home = load("home")["attributes"]
    left, right = home["content3"]["left_content"], home["content3"]["right_content"]
    feature = home["content4"]
    docs.append({
        "_id": "home",
        "_type": "home",
        "headline": home["content1"],
        "tagline": home["content2"],
        "columns": [
            {"_type": "textColumn", "_key": key("home", i), "title": col["title"], "body": portable(col["description"], ("home", i))}
            for i, col in enumerate((left, right))
        ],
        "feature": {
            "image": image(feature["left_content"]["image"]),
            "title": feature["right_content"]["title"],
            "body": portable(feature["right_content"]["description"], ("home", "feature")),
        },
    })

    docs.append({"_id": "about", "_type": "about", "body": portable(load("about")["attributes"]["Content"], ("about",))})

    setting = load("setting")["attributes"]
    docs.append({
        "_id": "generalSettings",
        "_type": "generalSettings",
        "webTitle": setting["Website_Title"],
        "logo": image(setting["Logo"], setting["Website_Title"]),
        "seo": {
            "seo_description": setting["SEO_Description"],
            "seo_keywords": setting["SEO_Keywords"],
            "seo_image": image(setting["SEO_Image"], setting["Website_Title"]),
        },
    })

    def clean(value):
        if isinstance(value, dict):
            return {k: clean(v) for k, v in value.items() if v is not None}
        if isinstance(value, list):
            return [clean(v) for v in value]
        if isinstance(value, str):
            return html.unescape(value)
        return value

    Path(out).write_text("".join(json.dumps(clean(d), ensure_ascii=False) + "\n" for d in docs))
    print(f"{len(docs)} documents → {out}")


if __name__ == "__main__":
    main(*sys.argv[1:3])
