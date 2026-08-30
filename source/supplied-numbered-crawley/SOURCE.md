# Supplied numbered Crawley transcription

The project initially contained eight standalone HTML files in `books/`. Their
upstream provenance was not embedded in the files. They were used only to
recover the standard numbered section boundaries while the published prose is
drawn from Project Gutenberg ebook 7142.

The exact original bytes are preserved in `books-original.zip`. The archive was
created without extra filesystem metadata, and every archived member was
independently hash-compared with its original before the working folder was
removed.

## Archive

- File: `books-original.zip`
- SHA-256: `e6e2222ceb298754b517870038ba755f2d9b08bac03bf77a934dfefa4f630acd`
- Members: `book-1.html` through `book-8.html`

## Original member hashes

| File | SHA-256 |
| --- | --- |
| `book-1.html` | `741552002ff891ed4289bdb984cf1c7afa29b878f6664abff540533dfb6b24fd` |
| `book-2.html` | `6aeaabf4c4b118924942ea67bcbacd441bf580335c9b573e2fa858ca765a2cf8` |
| `book-3.html` | `d5b0ea9adde0999b6cf70ebb9df400a7725a0e2ef646ac838aea0d448f32f4fb` |
| `book-4.html` | `44d59358e188d407498720a38590b73695806f7dded4d9bec3f568de02d3590d` |
| `book-5.html` | `2a214c6ba089ea647f16ce0380f49eb4247c298c095aa342809b3bac49afef71` |
| `book-6.html` | `f0e808aab4840f83695d6ca7228c1e200bd551b70085b30b8e40442d6bb7bc9e` |
| `book-7.html` | `b5fa4f632ef1042ca899678ba1ec3f8373252e2f4e50168a3718ef5f017a91f7` |
| `book-8.html` | `c7dd5ac382899a5cc3a1db91b5d4e37d929607a287c5aadfe5bc178184b1ae7f` |

The compact boundary data required by the splitter lives separately at
`source/section-boundaries/crawley-numbered-sections.json`.
