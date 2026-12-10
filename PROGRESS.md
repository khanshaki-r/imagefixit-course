# Progress

## Done
- Phase 0 (all four modules): 0.1 What ImageFixIt is · 0.2 Bytes, images, PDFs · 0.3 End-to-end journey · 0.4 Repository map.
- Phase 1: 1.1 How C++ becomes a running program · 1.2 CMake in this project (targets, PUBLIC/PRIVATE, four ways of finding dependencies, `pdfium.cmake`, GLOBAL, presets, install/export, ctest and exit 77).
- BUGS_FOUND.md: 7 findings (1 high, 3 medium, 3 low). #6 (1.1): the libpqxx `#undef` workaround is fragile and live. #7 (1.2): the PDFium download has no hash and no TLS verification on CMake 3.28.
- GLOSSARY.md covers every term up to module 1.2.
- Website live at https://khanshaki-r.github.io/imagefixit-course/ (public repo khanshaki-r/imagefixit-course, deployed by GitHub Actions on push).

## Next
- Phase 1, module 1.3: Linux basics for this project (processes, files and permissions, stdin/stdout/stderr, exit codes, signals, environment variables; tie to `convert-worker`, `run-sandboxed.sh`, `process.cpp`, the systemd units and the `imagefixit` service user).
- Then 1.4 Memory, 1.5 Modern C++.

## Notes for the next session
- The project has no git history (downloaded as a folder). Do not modify it from the course.
- Code areas not yet read in full for teaching: `pdf.cpp`, `sign.cpp`, `ocr.cpp`, `quality.cpp`, `zip.cpp`, `preset.cpp`, `tools/imgx/main.cpp`, most of `web/src/pages/`, `sdk/js/src/index.ts`, `docs/deploy/13-systemd-units.md`. Read each before its module.
- Plan-vs-code differences found so far: tus → multipart; WebSocket → polling; seccomp/per-job cgroups → bwrap + prlimit + timeout (+ systemd cgroup per service); wasm-vips → Canvas; dbmate → psql script; "API/daemon never link codecs" → they do; "production uses vcpkg" (pqxx.hpp comment) → production uses Ubuntu apt packages via `scripts/setup-ubuntu.sh`.
- 1.1 taught the 5 build steps, mangling, `.a` as an archive, NEEDED, the loader search order and the sandbox binds. 1.2 taught targets, usage requirements, dependency finding, presets, install/export and ctest. Later modules should refer back, not repeat.
- After each module: `node site/tools/build-manifest.mjs`, link check, commit; push only when the learner asks ("NEXT and push").
