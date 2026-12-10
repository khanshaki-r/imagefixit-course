# Progress

## Done
- Phase 0 (all four modules): 0.1 What ImageFixIt is · 0.2 Bytes, images, PDFs · 0.3 End-to-end journey · 0.4 Repository map.
- Phase 1: 1.1 How C++ becomes a running program · 1.2 CMake in this project (targets, PUBLIC/PRIVATE, four ways of finding dependencies, `pdfium.cmake`, GLOBAL, presets, install/export, ctest and exit 77) · 1.3 Linux basics (processes, fork/exec, file descriptors and pipes, exit codes and 128+N, signals and the stop flag, environment variables, permissions and umask, systemd and the service user).
- BUGS_FOUND.md: 8 findings (1 high, 3 medium, 4 low). #6 (1.1): the libpqxx `#undef` workaround is fragile and live. #7 (1.2): the PDFium download has no hash and no TLS verification on CMake 3.28. #8 (1.3): the signing key and the seal are created readable and `chmod`ed afterwards.
- GLOSSARY.md covers every term up to module 1.3 (133 entries).
- Website live at https://khanshaki-r.github.io/imagefixit-course/ (public repo khanshaki-r/imagefixit-course, deployed by GitHub Actions on push).

## Next
- Phase 1, module 1.4: Memory (stack vs heap, pointers and references, ownership, RAII, buffers; tie to image buffers in libvips, `std::vector<uint8_t>` byte handling, `ProcessResult`, the pipe buffers in `process.cpp`, and ASan from the `asan` preset).
- Then 1.5 Modern C++, then Phase 2.

## Notes for the next session
- The project has no git history (downloaded as a folder). Do not modify it from the course.
- Code areas not yet read in full for teaching: `pdf.cpp`, `sign.cpp`, `ocr.cpp`, `quality.cpp`, `zip.cpp`, `preset.cpp`, `tools/imgx/main.cpp`, most of `web/src/pages/`, `sdk/js/src/index.ts`, `docs/deploy/13-systemd-units.md` (read for 1.3: the unit files live only in this doc, not in `deploy/`). Read each before its module.
- Plan-vs-code differences found so far: tus → multipart; WebSocket → polling; seccomp/per-job cgroups → bwrap + prlimit + timeout (+ systemd cgroup per service); wasm-vips → Canvas; dbmate → psql script; "API/daemon never link codecs" → they do; "production uses vcpkg" (pqxx.hpp comment) → production uses Ubuntu apt packages via `scripts/setup-ubuntu.sh`; "systemd units in the repo" → only in `docs/deploy/13-systemd-units.md`, `deploy/` holds just `db/` and `sandbox/`; an empty `IFX_SANDBOX=` passes `deploy-check.sh` and runs jobs unsandboxed.
- 1.1 taught the 5 build steps, mangling, `.a` as an archive, NEEDED, the loader search order and the sandbox binds. 1.2 taught targets, usage requirements, dependency finding, presets, install/export and ctest. 1.3 taught processes, fds, pipes, exit codes, signals, env vars, permissions and systemd. Later modules should refer back, not repeat.
- After each module: `node site/tools/build-manifest.mjs`, link check, commit; push only when the learner asks ("NEXT and push").
