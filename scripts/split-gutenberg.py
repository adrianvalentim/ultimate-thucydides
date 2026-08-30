#!/usr/bin/env python3
"""Split Project Gutenberg ebook 7142 into numbered books and Book I parts.

The downloaded Gutenberg artifacts are read-only inputs. Section boundaries come
from the supplied numbered Crawley HTML files, while every emitted word and
punctuation mark comes from Gutenberg's complete HTML edition.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import unicodedata
import zipfile
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path


BOOKS = (
    (1, "I", 146),
    (2, "II", 103),
    (3, "III", 116),
    (4, "IV", 135),
    (5, "V", 116),
    (6, "VI", 105),
    (7, "VII", 87),
    (8, "VIII", 109),
)

BOOK_ONE_PARTS = (
    (1, "archaeology-and-method", "Archaeology and method", 1, 23),
    (2, "epidamnus-and-corcyra", "Epidamnus and Corcyra", 24, 55),
    (3, "potidaea", "Potidaea", 56, 66),
    (4, "spartan-debate", "Grievances, speeches, and the Spartan decision", 67, 88),
    (5, "pentecontaetia", "The Pentecontaetia and the deeper cause", 89, 118),
    (6, "final-diplomacy", "Final diplomacy, sacred curses, Pausanias, and Themistocles", 119, 138),
    (7, "pericles-response", "Ultimatums and Pericles' response", 139, 146),
)

SOURCE_MEMBER = "pg7142-images.html"
SOURCE_PAGE = "https://www.gutenberg.org/ebooks/7142"
SCRIPT_VERSION = 1


@dataclass(frozen=True)
class Token:
    value: str
    start: int
    end: int


class GutenbergParagraphs(HTMLParser):
    """Collect prose paragraphs while omitting Gutenberg's chapter subtitles."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.paragraphs: list[str] = []
        self._active = False
        self._skip = False
        self._chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "p":
            classes = dict(attrs).get("class", "") or ""
            self._active = True
            self._skip = "letter" in classes.split()
            self._chunks = []
        elif tag == "br" and self._active and not self._skip:
            self._chunks.append("\n")

    def handle_data(self, data: str) -> None:
        if self._active and not self._skip:
            self._chunks.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag != "p" or not self._active:
            return
        if not self._skip:
            text = normalize_paragraph("".join(self._chunks))
            if text:
                self.paragraphs.append(text)
        self._active = False
        self._skip = False
        self._chunks = []


class FragmentText(HTMLParser):
    """Extract text from the supplied simple HTML fragments."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.chunks: list[str] = []

    def handle_data(self, data: str) -> None:
        self.chunks.append(data)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"br", "p", "div", "blockquote"}:
            self.chunks.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in {"p", "div", "blockquote"}:
            self.chunks.append("\n")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def normalize_paragraph(value: str) -> str:
    lines = [re.sub(r"[ \t\r\f\v]+", " ", line).strip() for line in value.split("\n")]
    return "\n".join(line for line in lines if line).strip()


def normalize_fragment(value: str) -> str:
    parser = FragmentText()
    parser.feed(value)
    return re.sub(r"\s+", " ", "".join(parser.chunks)).strip()


def fold_word(value: str) -> str:
    value = (
        value.replace("æ", "ae")
        .replace("Æ", "AE")
        .replace("œ", "oe")
        .replace("Œ", "OE")
    )
    decomposed = unicodedata.normalize("NFKD", value)
    return "".join(char for char in decomposed if char.isalnum()).casefold()


def tokens(value: str) -> list[Token]:
    found: list[Token] = []
    for match in re.finditer(r"[\w]+(?:[’'][\w]+)*", value, flags=re.UNICODE):
        folded = fold_word(match.group(0))
        if folded:
            found.append(Token(folded, match.start(), match.end()))
    return found


def find_subsequence(haystack: list[str], needle: list[str], start: int) -> int | None:
    if not needle:
        return None
    first = needle[0]
    final_start = len(haystack) - len(needle)
    for index in range(start, final_start + 1):
        if haystack[index] == first and haystack[index : index + len(needle)] == needle:
            return index
    return None


def locate_section_starts(source_text: str, boundary_sections: list[str]) -> list[int]:
    source_tokens = tokens(source_text)
    source_words = [token.value for token in source_tokens]
    starts: list[int] = []
    cursor = 0

    for section_number, boundary_text in enumerate(boundary_sections, start=1):
        boundary_words = [token.value for token in tokens(boundary_text)]
        match_index: int | None = None
        section_start_index: int | None = None
        for skipped_prefix in range(0, min(4, len(boundary_words) - 4)):
            available = len(boundary_words) - skipped_prefix
            for anchor_length in range(min(16, available), 4, -1):
                anchor = boundary_words[skipped_prefix : skipped_prefix + anchor_length]
                match_index = find_subsequence(source_words, anchor, cursor + skipped_prefix)
                if match_index is None:
                    continue
                candidate = match_index - skipped_prefix
                if candidate >= cursor:
                    section_start_index = candidate
                    break
            if section_start_index is not None:
                break
        if section_start_index is None:
            preview = " ".join(boundary_words[:12])
            raise ValueError(f"Could not locate section {section_number} from anchor: {preview}")
        starts.append(source_tokens[section_start_index].start)
        cursor = section_start_index + 1

    if starts != sorted(starts) or len(starts) != len(set(starts)):
        raise ValueError("Section start positions are not strictly increasing")
    return starts


def extract_numbered_boundaries(path: Path, expected_count: int) -> list[str]:
    html = path.read_text(encoding="utf-8-sig")
    markers = list(re.finditer(r"\[(\d+)\]", html))
    numbers = [int(marker.group(1)) for marker in markers]
    expected = list(range(1, expected_count + 1))
    if numbers != expected:
        raise ValueError(f"{path} has unexpected markers: expected 1-{expected_count}")

    sections: list[str] = []
    for index, marker in enumerate(markers):
        end = markers[index + 1].start() if index + 1 < len(markers) else len(html)
        sections.append(normalize_fragment(html[marker.end() : end]))
    return sections


def build_boundary_manifest(boundary_dir: Path) -> dict[str, object]:
    books: dict[str, object] = {}
    source_files: dict[str, str] = {}
    for book_number, roman, expected_count in BOOKS:
        path = boundary_dir / f"book-{book_number}.html"
        sections = extract_numbered_boundaries(path, expected_count)
        anchors = []
        for section_number, section_text in enumerate(sections, start=1):
            section_tokens = tokens(section_text)
            anchor = " ".join(token.value for token in section_tokens[:32])
            if len(anchor.split()) < 5:
                raise ValueError(f"Boundary anchor {book_number}.{section_number} is too short")
            anchors.append({"section": section_number, "anchor": anchor})
        books[str(book_number)] = {
            "bookRoman": roman,
            "sections": expected_count,
            "anchors": anchors,
        }
        source_files[path.name] = sha256(path)
    return {
        "version": 1,
        "purpose": "Numbered section boundaries only; emitted prose comes from Gutenberg.",
        "sourceDirectory": str(boundary_dir),
        "sourceFiles": source_files,
        "books": books,
    }


def load_boundary_manifest(path: Path) -> dict[str, object]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    if payload.get("version") != 1:
        raise ValueError(f"Unsupported boundary manifest version in {path}")
    if set(payload.get("books", {})) != {str(number) for number, _, _ in BOOKS}:
        raise ValueError(f"Boundary manifest {path} does not contain Books I-VIII")
    return payload


def boundary_anchors(payload: dict[str, object], book_number: int, expected_count: int) -> list[str]:
    book = payload["books"][str(book_number)]
    anchors = book["anchors"]
    numbers = [entry["section"] for entry in anchors]
    if numbers != list(range(1, expected_count + 1)):
        raise ValueError(f"Boundary manifest has invalid section order for Book {book_number}")
    return [entry["anchor"] for entry in anchors]


def split_source_books(source_html: str) -> dict[int, str]:
    pattern = re.compile(
        r'<h2><a id="link2H_4_\d+"></a>\s*BOOK (I|II|III|IV|V|VI|VII|VIII) </h2>',
        flags=re.DOTALL,
    )
    matches = list(pattern.finditer(source_html))
    if len(matches) != 8:
        raise ValueError(f"Expected 8 Gutenberg book headings, found {len(matches)}")

    result: dict[int, str] = {}
    for index, match in enumerate(matches):
        start = match.end()
        if index + 1 < len(matches):
            end = matches[index + 1].start()
        else:
            footer = source_html.find('<h2 id="pg-footer-heading">', start)
            if footer < 0:
                raise ValueError("Could not find Project Gutenberg footer")
            end = footer
        parser = GutenbergParagraphs()
        parser.feed(source_html[start:end])
        result[index + 1] = "\n\n".join(parser.paragraphs).strip()
    return result


def sectionize(source_text: str, boundary_sections: list[str]) -> list[str]:
    starts = locate_section_starts(source_text, boundary_sections)
    sections: list[str] = []
    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else len(source_text)
        sections.append(source_text[start:end].strip())

    source_words = [token.value for token in tokens(source_text)]
    derived_words = [token.value for token in tokens("\n\n".join(sections))]
    if source_words != derived_words:
        raise ValueError("Derived sections do not provide exact normalized-token coverage")
    return sections


def markdown_for_book(book_number: int, roman: str, sections: list[str]) -> str:
    lines = [
        "---",
        f'title: "The History of the Peloponnesian War — Book {roman}"',
        f"book: {book_number}",
        f"sections: {len(sections)}",
        "translator: Richard Crawley",
        f"source: {SOURCE_PAGE}",
        "source_ebook: 7142",
        "derived: true",
        "---",
        "",
        f"# Book {roman}",
        "",
    ]
    for section_number, text in enumerate(sections, start=1):
        lines.extend((f"## {book_number}.{section_number}", "", text, ""))
    return "\n".join(lines).rstrip() + "\n"


def markdown_for_part(
    part_number: int,
    slug: str,
    title: str,
    first: int,
    last: int,
    sections: list[str],
) -> str:
    lines = [
        "---",
        f'title: "Book I, Part {part_number}: {title}"',
        "book: 1",
        f"part: {part_number}",
        f'part_slug: "{slug}"',
        f'section_range: "1.{first}–1.{last}"',
        f"sections: {last - first + 1}",
        "translator: Richard Crawley",
        f"source: {SOURCE_PAGE}",
        "source_ebook: 7142",
        "derived: true",
        "---",
        "",
        f"# Book I, Part {part_number}",
        "",
        f"## {title}",
        "",
    ]
    for section_number in range(first, last + 1):
        lines.extend((f"### 1.{section_number}", "", sections[section_number - 1], ""))
    return "\n".join(lines).rstrip() + "\n"


def write_json(path: Path, payload: object) -> None:
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-zip", type=Path, required=True)
    boundary_group = parser.add_mutually_exclusive_group(required=True)
    boundary_group.add_argument("--boundary-dir", type=Path)
    boundary_group.add_argument("--boundary-manifest", type=Path)
    parser.add_argument("--write-boundary-manifest", type=Path)
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()

    if args.write_boundary_manifest and not args.boundary_dir:
        parser.error("--write-boundary-manifest requires --boundary-dir")

    if args.boundary_dir:
        boundary_payload = build_boundary_manifest(args.boundary_dir)
        if args.write_boundary_manifest:
            args.write_boundary_manifest.parent.mkdir(parents=True, exist_ok=True)
            write_json(args.write_boundary_manifest, boundary_payload)
            active_boundary_manifest = args.write_boundary_manifest
        else:
            active_boundary_manifest = None
    else:
        boundary_payload = load_boundary_manifest(args.boundary_manifest)
        active_boundary_manifest = args.boundary_manifest

    with zipfile.ZipFile(args.source_zip) as archive:
        source_html = archive.read(SOURCE_MEMBER).decode("utf-8")

    source_books = split_source_books(source_html)
    book_dir = args.output_dir / "books"
    part_dir = args.output_dir / "book-1-parts"
    book_dir.mkdir(parents=True, exist_ok=True)
    part_dir.mkdir(parents=True, exist_ok=True)

    generated: list[Path] = []
    all_sections: dict[int, list[str]] = {}
    validation: dict[str, object] = {"books": {}, "book_1_parts": {}}

    for book_number, roman, expected_count in BOOKS:
        boundaries = boundary_anchors(boundary_payload, book_number, expected_count)
        sections = sectionize(source_books[book_number], boundaries)
        all_sections[book_number] = sections

        markdown_path = book_dir / f"book-{book_number}.md"
        json_path = book_dir / f"book-{book_number}.json"
        markdown_path.write_text(markdown_for_book(book_number, roman, sections), encoding="utf-8")
        write_json(
            json_path,
            {
                "book": book_number,
                "bookRoman": roman,
                "translator": "Richard Crawley",
                "source": SOURCE_PAGE,
                "sourceEbook": 7142,
                "sections": [
                    {"id": f"{book_number}.{number}", "number": number, "text": text}
                    for number, text in enumerate(sections, start=1)
                ],
            },
        )
        generated.extend((markdown_path, json_path))
        validation["books"][str(book_number)] = {
            "sections": len(sections),
            "expectedSections": expected_count,
            "normalizedTokenCoverage": True,
            "firstSection": f"{book_number}.1",
            "lastSection": f"{book_number}.{expected_count}",
        }

    book_one = all_sections[1]
    part_section_ids: list[str] = []
    for part_number, slug, title, first, last in BOOK_ONE_PARTS:
        filename = f"{part_number:02d}-{slug}.md"
        path = part_dir / filename
        path.write_text(
            markdown_for_part(part_number, slug, title, first, last, book_one),
            encoding="utf-8",
        )
        generated.append(path)
        ids = [f"1.{number}" for number in range(first, last + 1)]
        part_section_ids.extend(ids)
        validation["book_1_parts"][str(part_number)] = {
            "title": title,
            "file": str(path.relative_to(args.output_dir)),
            "firstSection": ids[0],
            "lastSection": ids[-1],
            "sections": len(ids),
        }

    expected_part_ids = [f"1.{number}" for number in range(1, 147)]
    if part_section_ids != expected_part_ids:
        raise ValueError("Book I parts are not a complete, ordered 1.1-1.146 partition")

    manifest_path = args.output_dir / "manifest.json"
    write_json(
        manifest_path,
        {
            "scriptVersion": SCRIPT_VERSION,
            "source": {
                "ebook": 7142,
                "page": SOURCE_PAGE,
                "archive": str(args.source_zip),
                "archiveSha256": sha256(args.source_zip),
                "member": SOURCE_MEMBER,
            },
            "boundaryGuide": {
                "manifest": str(active_boundary_manifest) if active_boundary_manifest else None,
                "manifestSha256": sha256(active_boundary_manifest) if active_boundary_manifest else None,
                "purpose": boundary_payload["purpose"],
                "archivedSourceFiles": boundary_payload["sourceFiles"],
            },
            "validation": validation,
            "generatedFiles": {
                str(path.relative_to(args.output_dir)): sha256(path)
                for path in sorted(generated)
            },
        },
    )

    # Some mounted macOS volumes create AppleDouble metadata beside new files.
    # They are never part of the generated edition and would make folder-level
    # validation nondeterministic.
    for sidecar in args.output_dir.rglob("._*"):
        if sidecar.is_file():
            sidecar.unlink()

    print(f"generated_books={len(BOOKS)}")
    print(f"generated_book_files={len(BOOKS) * 2}")
    print(f"generated_book_1_parts={len(BOOK_ONE_PARTS)}")
    print(f"total_sections={sum(count for _, _, count in BOOKS)}")
    print("normalized_token_coverage=ok")
    print("book_1_part_partition=ok")
    print(f"manifest={manifest_path}")


if __name__ == "__main__":
    main()
