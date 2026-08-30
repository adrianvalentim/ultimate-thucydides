#!/usr/bin/env python3
"""Validate the immutable public-domain Thucydides companion collection."""

from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
COLLECTION = PROJECT_ROOT / "source" / "reading-companions"
CATALOG_PATH = COLLECTION / "CATALOG.json"
MANIFEST_PATH = COLLECTION / "manifest.json"
ARTIFACT_SUFFIXES = {".pdf", ".txt", ".epub"}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def pdf_pages(path: Path) -> int:
    pdfinfo = shutil.which("pdfinfo")
    if pdfinfo:
        result = subprocess.run(
            [pdfinfo, str(path)],
            check=True,
            capture_output=True,
            text=True,
        )
        for line in result.stdout.splitlines():
            if line.startswith("Pages:"):
                return int(line.split(":", 1)[1].strip())
        raise ValueError("pdfinfo did not report a page count")

    try:
        from pypdf import PdfReader  # type: ignore[import-not-found]
    except ImportError as exc:
        raise RuntimeError("PDF page validation requires pdfinfo or pypdf") from exc
    return len(PdfReader(str(path)).pages)


def main() -> int:
    failures: list[str] = []
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))

    if catalog.get("rights", {}).get("jurisdiction") != "United States":
        failures.append("catalog rights jurisdiction is not United States")

    catalog_files = [
        file_record
        for work in catalog.get("works", [])
        for file_record in work.get("files", [])
    ]
    catalog_paths = [record["path"] for record in catalog_files]
    manifest_records = manifest.get("artifacts", [])
    manifest_paths = [record["path"] for record in manifest_records]

    if len(catalog_paths) != len(set(catalog_paths)):
        failures.append("CATALOG.json contains duplicate artifact paths")
    if len(manifest_paths) != len(set(manifest_paths)):
        failures.append("manifest.json contains duplicate artifact paths")
    if set(catalog_paths) != set(manifest_paths):
        missing = sorted(set(catalog_paths) - set(manifest_paths))
        extra = sorted(set(manifest_paths) - set(catalog_paths))
        failures.append(f"catalog/manifest mismatch: missing={missing}, extra={extra}")
    if manifest.get("artifactCount") != len(manifest_records):
        failures.append("manifest artifactCount does not match its records")

    actual_paths = {
        str(path.relative_to(COLLECTION))
        for path in COLLECTION.rglob("*")
        if path.is_file()
        and not path.name.startswith("._")
        and path.suffix.lower() in ARTIFACT_SUFFIXES
    }
    if actual_paths != set(manifest_paths):
        missing = sorted(set(manifest_paths) - actual_paths)
        extra = sorted(actual_paths - set(manifest_paths))
        failures.append(f"artifact file-set mismatch: missing={missing}, extra={extra}")

    for record in manifest_records:
        relative = record["path"]
        path = COLLECTION / relative
        if not path.is_file():
            failures.append(f"missing artifact: {relative}")
            continue
        if path.stat().st_size != record["bytes"]:
            failures.append(
                f"size mismatch: {relative} expected={record['bytes']} "
                f"actual={path.stat().st_size}"
            )
        actual_hash = sha256(path)
        if actual_hash != record["sha256"]:
            failures.append(
                f"SHA-256 mismatch: {relative} expected={record['sha256']} "
                f"actual={actual_hash}"
            )

        suffix = path.suffix.lower()
        if suffix == ".pdf":
            if path.read_bytes()[:5] != b"%PDF-":
                failures.append(f"invalid PDF signature: {relative}")
            try:
                pages = pdf_pages(path)
            except Exception as exc:  # validation should report every failed file
                failures.append(f"PDF page check failed: {relative}: {exc}")
            else:
                if pages != record.get("pages"):
                    failures.append(
                        f"PDF page mismatch: {relative} "
                        f"expected={record.get('pages')} actual={pages}"
                    )
        elif suffix == ".epub":
            try:
                with zipfile.ZipFile(path) as archive:
                    bad_member = archive.testzip()
                    mimetype = archive.read("mimetype")
            except Exception as exc:
                failures.append(f"EPUB validation failed: {relative}: {exc}")
            else:
                if bad_member:
                    failures.append(f"EPUB corrupt member: {relative}: {bad_member}")
                if mimetype != b"application/epub+zip":
                    failures.append(f"EPUB mimetype mismatch: {relative}")
        elif suffix == ".txt":
            data = path.read_bytes()
            if len(data) < 100_000:
                failures.append(f"text artifact unexpectedly small: {relative}")
            if b"\x00" in data:
                failures.append(f"text artifact contains NUL bytes: {relative}")

    for record in catalog_files:
        if not record.get("upstreamUrl", "").startswith("https://"):
            failures.append(f"invalid upstream URL: {record.get('path')}")

    if failures:
        print(f"Reading companion validation failed: {len(failures)} issue(s)")
        for failure in failures:
            print(f"- {failure}")
        return 1

    pdf_count = sum(path.endswith(".pdf") for path in manifest_paths)
    epub_count = sum(path.endswith(".epub") for path in manifest_paths)
    text_count = sum(path.endswith(".txt") for path in manifest_paths)
    total_bytes = sum(record["bytes"] for record in manifest_records)
    print(
        "Reading companion validation passed: "
        f"works={len(catalog['works'])}, artifacts={len(manifest_records)}, "
        f"pdfs={pdf_count}, epubs={epub_count}, texts={text_count}, "
        f"bytes={total_bytes}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
