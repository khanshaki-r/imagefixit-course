# ImageFixIt Deep-Dive Course

Learn system software engineering from zero to architect level, through one real project: **ImageFixIt**, your image and PDF converter.

**Read it as a website:** https://khanshaki-r.github.io/imagefixit-course/ (sidebar syllabus, interview flashcards, glossary, search, progress tracking). See [site/README.md](site/README.md).

The project lives next to this folder: [`../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/`](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/). Every module calls it **"the project"**.

## What you will be able to do at the end

1. Explain any part of the project, from one byte of a JPEG to the whole production server, in simple words.
2. Walk an interviewer through the code: what happens, line by line, when a user converts a photo.
3. Defend every design decision: why C++, why a sandbox, why PostgreSQL as a queue, why signed receipts, and what the alternatives were.
4. Answer system design questions ("design an image conversion service for 10 million users") using this project as your proof.
5. Spot real bugs and weaknesses in the project, and say how you would fix them. Senior engineers are judged on this.

## How each module works

Every module has the same shape, so you always know where you are:

| Part | What it gives you |
|---|---|
| In one line | The whole idea in one sentence |
| The story | An everyday picture of the idea |
| Why this exists | What breaks without it |
| Level 1: Beginner | The idea with no jargon |
| Level 2: Working engineer | How the project does it, with real code |
| Level 3: Senior / architect | Trade-offs, alternatives, failure, scale, security |
| Diagram | A picture you can redraw on a whiteboard |
| Try it yourself | A small lab on your own Windows machine |
| Mistakes and real bugs | What goes wrong, often from this very project |
| Interview questions | Questions at every level, with model answers |
| Say it in 30 seconds | How to explain it out loud |
| Revision | Three lines to remember |

**The running analogy.** The whole course treats the product as a **photo studio**. The web page is the shop counter, the API server is the receptionist, the database is the order register, the worker daemon is the floor manager, the sandbox is a sealed glass room, and `convert-worker` is the technician inside it. Module 0.1 introduces each one.

**How to move forward.** Read a module, do its lab, then say **NEXT** to get the next one. Ask a question at any time.

## Syllabus

Status: ✅ written · ⬜ next.

### Phase 0: The big picture (start here, zero knowledge assumed)
| # | Module | Status |
|---|---|---|
| 0.1 | [What ImageFixIt is, and the cast of characters](phase-0-big-picture/0.1-what-imagefixit-is.md) | ✅ |
| 0.2 | [Bytes, files, images and PDFs from zero](phase-0-big-picture/0.2-bytes-images-pdfs.md) | ✅ |
| 0.3 | [The end-to-end journey of one photo](phase-0-big-picture/0.3-end-to-end-journey.md) (the most important module) | ✅ |
| 0.4 | [The repository map: every folder and why it exists](phase-0-big-picture/0.4-repository-map.md) | ✅ |

### Phase 1: Foundations you need to read this code
| # | Module | Status |
|---|---|---|
| 1.1 | [How C++ becomes a running program: compiler, linker, headers, static and shared libraries](phase-1-foundations/1.1-from-source-to-running-program.md) | ✅ |
| 1.2 | [CMake in this project: targets, presets, PUBLIC vs PRIVATE, fetching PDFium](phase-1-foundations/1.2-cmake-in-this-project.md) | ✅ |
| 1.3 | [Linux basics for this project: processes, files, stdin/stdout, exit codes, signals](phase-1-foundations/1.3-linux-basics.md) | ✅ |
| 1.4 | Memory from zero: stack, heap, ownership, RAII, leaks, use-after-free | ⬜ |
| 1.5 | Modern C++ used here: `std::expected`, `optional`, `span`, `shared_ptr`, pimpl, lambdas, `call_once` | ⬜ |

### Phase 2: The engine (`libconvert`)
| # | Module | Status |
|---|---|---|
| 2.1 | Errors and limits: `Result<T>`, stable error codes, decompression bombs | ⬜ |
| 2.2 | Images with libvips: lazy pipelines, probe vs open, fit modes, EXIF orientation, colour | ⬜ |
| 2.3 | Encoding and the exact-file-size search: binary search, `pad_jpeg`, DPI tags, metadata stripping | ⬜ |
| 2.4 | Presets: data-driven design and the "why was my photo rejected" checklist | ⬜ |
| 2.5 | PDF internals, QPDF and PDFium: object trees, sanitising, encryption, thread safety | ⬜ |
| 2.6 | OCR, Smart Compress (MS-SSIM) and writing a ZIP file by hand | ⬜ |
| 2.7 | Digital signatures in PDFs: PAdES, CMS, ByteRange placeholders | ⬜ |
| 2.8 | The job contract: one JSON in, one JSON out, and the table of handlers | ⬜ |

### Phase 3: Isolation and security
| # | Module | Status |
|---|---|---|
| 3.1 | Why untrusted files are parsed in a separate process | ⬜ |
| 3.2 | Running a child process: `pipe`, `fork`, `exec`, `poll`, `waitpid`, and the deadlock it avoids | ⬜ |
| 3.3 | The sandbox: namespaces, bubblewrap, `prlimit`, `timeout`, seccomp and cgroups | ⬜ |
| 3.4 | Threat modelling the whole product: bombs, polyglots, path tricks, leaks, abuse | ⬜ |

### Phase 4: The backend
| # | Module | Status |
|---|---|---|
| 4.1 | HTTP and REST from zero: requests, status codes, headers, cookies | ⬜ |
| 4.2 | PostgreSQL schema design: tables, enums, partial indexes, migrations | ⬜ |
| 4.3 | PostgreSQL as a job queue: `SKIP LOCKED`, `LISTEN/NOTIFY`, triggers, retries | ⬜ |
| 4.4 | The worker daemon: claim, process, finish, sweep, reap | ⬜ |
| 4.5 | Proof of deletion: hashes, Ed25519 signatures, canonical JSON, hash chains | ⬜ |
| 4.6 | The Drogon API: routes, sessions, quotas inside transactions, one-time downloads | ⬜ |
| 4.7 | API keys, tiers, admin endpoints, HMAC webhooks and idempotency | ⬜ |

### Phase 5: The frontend
| # | Module | Status |
|---|---|---|
| 5.1 | The web from zero: HTML, JavaScript, TypeScript, React, Vite | ⬜ |
| 5.2 | Local Mode: Canvas, Web Workers and the same algorithm in TypeScript | ⬜ |
| 5.3 | Server Mode in the browser: polling, receipts verified client-side, security headers | ⬜ |
| 5.4 | The SDK and OpenAPI: a product for developers | ⬜ |

### Phase 6: Quality and delivery
| # | Module | Status |
|---|---|---|
| 6.1 | Testing: Catch2 unit tests, hostile-input tests, Playwright privacy test, sanitizers | ⬜ |
| 6.2 | Packaging: install rules, exported CMake packages, pinned dependencies, licences | ⬜ |
| 6.3 | Deployment: one VM, systemd hardening, tmpfs, Caddy, TLS, DNS, Cloudflare | ⬜ |
| 6.4 | Operations: logs, health checks, troubleshooting, abuse limits | ⬜ |

### Phase 7: Architect level
| # | Module | Status |
|---|---|---|
| 7.1 | Every design decision and its trade-off (decision records) | ⬜ |
| 7.2 | Plan vs reality: what the plan promised and what the code does | ⬜ |
| 7.3 | Failure modes: what happens when each part dies | ⬜ |
| 7.4 | Scaling from one VM to millions of users: what breaks first | ⬜ |
| 7.5 | A full code review of the project: bugs, risks and fixes | ⬜ |

### Phase 8: Interview mastery
| # | Module | Status |
|---|---|---|
| 8.1 | Telling the project story: 30-second, 2-minute and 10-minute versions | ⬜ |
| 8.2 | System design interview: "Design an image conversion service" | ⬜ |
| 8.3 | The question bank: 150 questions by level, with model answers | ⬜ |
| 8.4 | Mock interview: "walk me through your code" drills | ⬜ |

## Other files

- [PROGRESS.md](PROGRESS.md): where you are.
- [GLOSSARY.md](GLOSSARY.md): every term, in plain words.
- [BUGS_FOUND.md](BUGS_FOUND.md): real problems found in the project while teaching. Each one is an interview story.
