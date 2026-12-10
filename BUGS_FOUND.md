# Bugs and gaps found in the project while teaching

Each entry is a real finding in the project's code, checked against the source. None has been fixed from this course: fixing is your decision. Each one is also an interview story: *how I found it, why it matters, how I would fix it, how I would test it.*

Severity: **High** breaks a core promise · **Medium** a weakness or a design gap · **Low** hygiene.

---

## 1. Cancelled queued jobs are never wiped (High, privacy)

- **Where:** `cancel` in [services/api/main.cpp:448](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/api/main.cpp#L448), and `sweep` in [services/worker-daemon/main.cpp:280](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/worker-daemon/main.cpp#L280).
- **What happens:** `DELETE /v1/jobs/{id}` on a `queued` job (files already uploaded) sets `status = 'cancelled'` and `expires_at = now()`, and replies `{"wipes_within_seconds": 5}`. The sweeper only expires rows in `awaiting_upload`, `queued`, `done` or `failed`. Nothing else deletes the folder of a cancelled job. The uploaded file stays in the RAM job folder until reboot.
- **Why it matters:** the one path where the user explicitly asks for deletion is the one where deletion never happens. It contradicts the API's own reply and the privacy policy.
- **Why tests missed it:** [scripts/test-api.sh:114](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/scripts/test-api.sh#L114) checks the reply says "cancelled", not that the folder is gone.
- **Fix:** let `sweep` also select `cancelled` rows past `expires_at` (for example, add `'cancelled'` to its status list, so the row ends as `expired` and the folder is removed).
- **Test:** create, upload, cancel, wait 6 seconds, assert `jobs/<id>/` does not exist.
- **Taught in:** module 0.3.

## 2. API and daemon link the codec libraries (Medium, architecture)

- **Where:** [services/api/CMakeLists.txt](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/api/CMakeLists.txt), [services/worker-daemon/CMakeLists.txt](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/worker-daemon/CMakeLists.txt).
- **What happens:** the plan (section 7.2) says the API and the daemon never link libvips, PDFium or QPDF. Both link `convert::convert`. The API needs `known_ops()` (which lives in `jobs.cpp`, beside every handler) and presets; the daemon needs file helpers and the signing identity. So all the codec libraries are linked in. They are never *called* on user bytes.
- **Why it matters:** the boundary is enforced by review, not by the build. A libvips security update also forces an API rebuild and restart.
- **Fix:** split `libconvert` into `convert_core` (errors, limits, op names, presets data, file helpers, signing identity) and `convert_engines`; link only the core into the API and the daemon.
- **Check:** `ldd imagefixit-api | grep -E 'vips|pdfium|qpdf'` should print nothing after the fix.
- **Taught in:** module 0.4.

## 3. Download tokens compared in non-constant time (Low, security hygiene)

- **Where:** `get_job` ([main.cpp:394](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/api/main.cpp#L394)) uses `==`; `download` ([main.cpp:411](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/api/main.cpp#L411)) uses `!=`.
- **What happens:** ordinary string comparison stops at the first different character, so its timing leaks how much of a guess was right. Over a network with 48 random hex characters this is very hard to exploit, but the webhook code in the same file already uses `sodium_memcmp` (`same_secret`).
- **Fix:** use `same_secret(token, stored)` in both places.
- **Taught in:** module 0.3 (interview question 10); deeper in 4.6.

## 4. Dev-only CORS preflight header overwritten (Low, development only, verify in Drogon)

- **Where:** [services/api/main.cpp:771-772](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/api/main.cpp#L771-L772).
- **What happens:** `Access-Control-Allow-Headers` is added twice: first `Content-Type, Authorization, X-Api-Key`, then `Content-Type`. If Drogon's `addHeader` replaces an existing header of the same name (its response headers are stored in a map), the final value is only `Content-Type`. Then a cross-origin dev setup could not send `Authorization` (API keys) in preflighted requests.
- **Scope:** only when `IFX_CORS_ORIGIN` is set (development). Production serves app and API from one origin, so there is no CORS.
- **Fix:** delete the second line.
- **Status:** plausible from the code; confirm by sending an `OPTIONS` request in dev and reading the response header.

## 5. The receipt does not cover output deletion (Medium, documented limitation)

- **Where:** `write_receipt` in [services/worker-daemon/main.cpp:162](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/worker-daemon/main.cpp#L162).
- **What happens:** the receipt is signed right after the **inputs** are wiped, and says `inputs_wiped_at`. Outputs are deleted later (after download or expiry), and that moment is not signed anywhere.
- **Why it matters:** it is not a bug, but marketing must not say the receipt proves "your files were deleted". It proves the inputs were deleted (according to the operator) and what the output's hash was.
- **Possible improvement:** a second signed, chained "outputs wiped" event appended by the sweeper.
- **Taught in:** module 0.3.

## 6. The libpqxx `#undef` workaround is fragile (Low, latent build risk)

- **Where:** [services/common/include/ifx/pqxx.hpp](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/common/include/ifx/pqxx.hpp), used by [services/worker-daemon/main.cpp:32](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/worker-daemon/main.cpp#L32).
- **What happens:** the header removes `__cpp_lib_source_location` so libpqxx's headers match Ubuntu 24.04's C++17-built `libpqxx.so`. It works today. Three risks: (a) the rule "include pqxx only through this header" is enforced by a comment only; a direct `#include <pqxx/pqxx>` in another file brings back the link error, or an ODR violation that no compiler is required to warn about; (b) it is tied to one build of libpqxx: a library built with C++20 or later would probably need the opposite, so an Ubuntu upgrade can break the daemon's build; (c) `#undef` of a standard-library macro is outside what the C++ standard allows (GCC tolerates it).
- **Plan vs code:** the comment says production uses vcpkg and does not need this. Production is in fact built from apt packages (`scripts/setup-ubuntu.sh`, `docs/deploy/05-build.md`), so the workaround is live.
- **Fix (cheap):** a CI check that fails on any `#include <pqxx/` outside `ifx/pqxx.hpp`, plus a line in the upgrade runbook: "re-check `ifx/pqxx.hpp` when the Ubuntu release changes".
- **Fix (real):** build C++ dependencies with the project's own toolchain and `-std=c++23` (the planned vcpkg build), or use libpq's C API, which has no C++ ABI.
- **Taught in:** module 1.1.

## 7. The PDFium download is not verified (Medium, supply chain)

- **Where:** `file(DOWNLOAD …)` in [cmake/pdfium.cmake:28](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/cmake/pdfium.cmake#L28).
- **What happens:** the build downloads `libpdfium.so` from a GitHub release at configure time with no `EXPECTED_HASH`. The pinned tag (`chromium/8076`) pins a name, not the bytes; a release asset can be replaced. Before CMake 3.31, `file(DOWNLOAD)` also does not verify the server's TLS certificate unless `TLS_VERIFY ON` (or `CMAKE_TLS_VERIFY`) is set, and Ubuntu 24.04, the build platform, ships CMake 3.28.
- **Why it matters:** PDFium is the code that renders hostile PDFs inside `convert-worker`. A substituted library would run in every PDF job. The sandbox limits the damage; it does not make it acceptable.
- **Fix:** add `EXPECTED_HASH SHA256=<hash>` (one per architecture, x64 and arm64) and `TLS_VERIFY ON`; keep the hashes next to `IMAGEFIXIT_PDFIUM_VERSION` so a version bump without new hashes fails.
- **Test:** change one character of the expected hash and confirm configure stops with a hash mismatch.
- **Taught in:** module 1.2.

## 8. Private keys are created readable, then locked (Low, security hygiene)

- **Where:** `SigningKey::load_or_create` in [services/common/src/receipts.cpp:77-82](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/common/src/receipts.cpp#L77-L82); `ensure_seal` in [services/worker-daemon/main.cpp:84-89](../ImageConverter-claude-image-pdf-conversion-research-ifg6fu/services/worker-daemon/main.cpp#L84-L89).
- **What happens:** the receipt signing key, the PDF seal (`seal.p12`) and its password file are created with `std::ofstream` (mode `0666` minus the umask), the secret is written, and only afterwards are they `chmod`ed to `0600`. Under systemd (`UMask=0027`) they are briefly `0640`; on a developer machine (umask `0022`) briefly `0644`, readable by every local user. If the process dies between the write and the `chmod`, they stay that way, and the next start reuses them. The results of `chmod` and `fs::permissions` are not checked.
- **Why it matters:** the signing key is the one file whose leak lets someone forge receipts. The `0750` state directory limits exposure in production; it does not excuse the order.
- **Fix:** create the file private from the start (`open(path, O_WRONLY | O_CREAT | O_EXCL, 0600)` and write through that descriptor, or `umask(077)` around creation), and check every result.
- **Test:** remove the key, start the daemon under `umask 0022`, and assert the key file is created as `0600` (`strace -e trace=openat` shows the mode it was created with).
- **Taught in:** module 1.3.
