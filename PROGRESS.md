# Progress

## Done
- Phase 0 (all four modules): 0.1 What ImageFixIt is · 0.2 Bytes, images, PDFs · 0.3 End-to-end journey · 0.4 Repository map.
- Phase 1: 1.1 How C++ becomes a running program (five steps, mangling, static vs shared, the loader and the sandbox binds, the libpqxx ABI story).
- BUGS_FOUND.md: 6 findings (1 high, 2 medium, 3 low). #6 added in 1.1: the libpqxx `#undef` workaround is fragile and is live in production.
- GLOSSARY.md covers every term from Phase 0 and module 1.1.

## Next
- Phase 1, module 1.2: CMake in this project (targets, presets, PUBLIC vs PRIVATE, `IMPORTED` PDFium download in `cmake/pdfium.cmake`, `BUILD_INTERFACE`/`INSTALL_INTERFACE`, install/export, `pkg_check_modules`, the Drogon `find_library` workaround, `ctest` with `SKIP_RETURN_CODE 77`).
- Then 1.3 Linux basics, 1.4 Memory, 1.5 Modern C++.

## Notes for the next session
- The project has no git history (downloaded as a folder). Do not modify it from the course.
- Code areas not yet read in full for teaching: `pdf.cpp`, `sign.cpp`, `ocr.cpp`, `quality.cpp`, `zip.cpp`, `preset.cpp`, `tools/imgx/main.cpp`, `tools/CMakeLists.txt`, `libconvert/tests/CMakeLists.txt`, most of `web/src/pages/`, `sdk/js/src/index.ts`, `docs/deploy/13-systemd-units.md`. Read each before its module.
- Plan-vs-code differences found so far: tus → multipart; WebSocket → polling; seccomp/per-job cgroups → bwrap + prlimit + timeout (+ systemd cgroup per service); wasm-vips → Canvas; dbmate → psql script; "API/daemon never link codecs" → they do; "production uses vcpkg" (pqxx.hpp comment) → production uses Ubuntu apt packages via `scripts/setup-ubuntu.sh`.
- 1.1 already taught: the 5 build steps, mangling, `.a` as an archive, NEEDED, loader search order, RPATH stripped at install + `ldconfig`, sandbox binds for the loader. 1.2 should build on these, not repeat them.
