# Glossary

Every technical word in the course, in plain language. The module where it is first taught is in brackets.

**ABI (Application Binary Interface)** — The rules for how compiled code talks to other compiled code (sizes, names, calling convention). Headers and the library must agree, or programs crash or fail to link. [0.4; in depth 1.1]

**ABI mismatch** — The header describes one build of a library, and the compiled library is a different build. A name change gives a link error; a layout change gives silent corruption. The libpqxx C++17/C++23 problem is one. [1.1]

**Alpha** — A fourth channel that stores transparency. [0.2]

**API (Application Programming Interface)** — A defined way for programs to talk to each other. Here: the HTTP endpoints under `/v1/` served by `imagefixit-api`. [0.1]

**Archive (`.a`)** — A box of object files with no compression and no list of dependencies. A static library on Linux is an archive. [1.1]

**At-least-once** — A job may run more than once (for example after a crash), but is never silently lost. Handlers must then be safe to repeat. [0.3]

**Attack surface** — All the places an attacker can reach code. File parsers are the largest part of it here. [0.1]

**Band / channel** — One number per pixel for one colour component. Grey = 1 band, RGB = 3, RGBA or CMYK = 4. [0.2]

**Big-endian** — The most significant byte comes first. JPEG lengths are big-endian. [0.2]

**Binary (executable)** — A compiled program that can run. [0.4]

**Binary search** — Find a value in a sorted range by testing the middle and halving each time; about 7 tries for 1..100. Used to find the best JPEG quality under a size limit. [0.2]

**Bit** — A single 0 or 1. [0.2]

**bubblewrap (bwrap)** — A Linux tool that starts a program in new namespaces with a restricted view of files, no network and no privileges. The sandbox. [0.1]

**Build directory** — The folder where CMake puts every generated file (`build/dev`, `build/release`). Delete it any time to start clean; the sources stay untouched. [1.2]

**Byte** — 8 bits; a number from 0 to 255; two hex digits. [0.2]

**Caddy** — The web server in front of everything: HTTPS certificates, serving the web app, forwarding `/v1/*` to the API. [0.3]

**Canonical JSON** — JSON written in one exact way (sorted keys, no spaces) so the same data always produces the same bytes. Needed before signing. [0.3]

**Canvas / OffscreenCanvas** — A browser drawing surface held in memory. Local Mode resizes and encodes with it. [0.3]

**Catch2** — The C++ unit-test library the project uses. One test program (`convert_tests`) holds many `TEST_CASE`s. [1.2]

**Close-on-exec (`O_CLOEXEC`)** — A mark on a file descriptor meaning "close this when the process execs another program". Without it, open files and sockets leak into children. [1.3]

**CMake cache (`CMakeCache.txt`)** — The file in the build directory that remembers every setting and every library found at configure time. Change a value with `-D`; editing the default in CMakeLists.txt does not change a cached value. [1.2]

**CMake** — The tool that describes how to build the C++ code (targets, libraries, flags). [0.4]

**Colour space** — The agreement that says what colour a set of numbers means. sRGB for screens, CMYK for print. [0.2]

**`compile_commands.json`** — A file CMake writes listing the exact compile command for every source file. Editors and clang-tidy read it; you can read it to see what CMake decided. [1.2]

**Compiler** — The program that translates one source file into machine code (an object file). The project uses GCC (`g++`) with `-std=c++23`. [1.1]

**Configure / build / test** — The three CMake steps: configure (`cmake --preset dev`: find, download, write build files), build (`cmake --build`: compile and link what changed), test (`ctest`). [1.2]

**`ctest`** — CMake's test runner. Runs every test registered with `add_test` or `catch_discover_tests`; exit code 77 is reported as "skipped" when `SKIP_RETURN_CODE 77` is set. [1.2]

**Daemon** — A program that runs in the background for a long time, waiting for work. [0.1]

**Declaration / definition** — A declaration promises something exists ("function `run_job_json` takes text"); a definition is its actual code. Headers hold declarations; `.cpp` files hold definitions. [1.1]

**Decompression bomb** — A tiny file whose header claims huge dimensions, so decoding it would use gigabytes of memory. [0.2]

**Defence in depth** — Several independent layers of protection, so one failure is caught by the next. [0.2]

**DPI (dots per inch)** — A label in the file that says how many pixels go in one printed inch. It does not change any pixel. [0.2]

**`dup2`** — A system call that makes one file descriptor point at the same thing as another. Used to wire a child's stdin/stdout/stderr to pipes. [1.3]

**Dynamic loader (`ld-linux`, `ld.so`)** — The small program the kernel starts first for a dynamically linked program. It finds and attaches every shared library, then calls `main`. It searches RPATH, `LD_LIBRARY_PATH`, `/etc/ld.so.cache`, then `/lib` and `/usr/lib`. Not the same as a libvips "loader". [1.1]

**Ed25519** — A modern digital signature algorithm. A secret key signs; anyone with the public key can verify. Used for receipts. [0.1]

**ELF** — Linux's executable file format. It starts with the magic bytes `7F 45 4C 46`. Windows uses PE files, starting `4D 5A` ("MZ"). [1.1]

**Environment variable** — A `NAME=value` setting carried by every process and copied to its children. The services read all their settings this way. [1.3]

**`EnvironmentFile=`** — A systemd setting that loads environment variables from a file, read as root before the service drops privileges. Here `/etc/imagefixit/*.env`, mode 0600. [1.3]

**EOF (end of file)** — What a reader sees when there is no more data and the writer has closed its end. The worker knows the job is complete when stdin reaches EOF. [1.3]

**EXIF** — Metadata inside photos: camera, time, orientation, and often GPS location. [0.2]

**Exit code** — A small number a program returns when it ends. 0 = success. `convert-worker` uses 0 ok, 1 operation failed, 2 invalid job. [0.3]

**`_exit`** — Ends a process immediately, without running clean-up handlers or flushing buffers. The only safe way to end a forked child that failed to `exec`. [1.3]

**Feature-test macro** — A macro the standard library defines to announce a feature, such as `__cpp_lib_source_location`. Libraries check them to decide what to declare. [1.1]

**File descriptor (fd)** — A small number a process uses for an open file, pipe or socket. 0, 1 and 2 are stdin, stdout and stderr. [1.3]

**File permissions (rwx, 0600, 0750)** — Read, write and execute rights for the owner, the group and everyone else, often written as three octal digits (read 4, write 2, execute 1). [1.3]

**`find_package`** — The CMake command that finds a library through its CMake package file or a built-in finder and gives you a ready-made target such as `OpenSSL::Crypto`. [1.2]

**`FOR UPDATE SKIP LOCKED`** — A PostgreSQL clause: lock the rows I select, and skip rows someone else has locked. It turns a table into a safe multi-worker queue. [0.3]

**`fork` / `exec`** — `fork` copies the running process; `exec` replaces the copy with another program. How one program starts another on Linux. [0.3]

**Generator (CMake)** — The build tool CMake writes instructions for. This project uses Ninja. [1.2]

**Generator expression** — A CMake value written `$<...>` that is decided late, when the context is known, for example `$<BUILD_INTERFACE:...>` vs `$<INSTALL_INTERFACE:...>`. [1.2]

**`GLOBAL` (imported target)** — Makes an imported target visible in every directory of the project, not only where it was created. Needed for `PkgConfig::QPDF`, which the sibling tests folder uses. [1.2]

**Hash (SHA-256)** — A fixed-size fingerprint of any data. Change one bit and the fingerprint changes completely. [0.1]

**Hash chain** — Each entry includes the hash of the previous one, so changing or deleting an old entry breaks all later ones. [0.1]

**Header (of a file)** — The small first part of a file that describes it (format, size). Cheap to read. [0.2]

**Header file (`.hpp`)** — A C++ file of declarations that other files `#include`. The "cast list". [1.1]

**Header-only library** — A library whose code is all in headers, so nothing needs linking. `nlohmann/json` is one. [1.1]

**Hexadecimal (hex)** — Counting in base 16 with digits 0–9 and A–F. One byte = two hex digits. [0.2]

**ICC profile** — Metadata that describes a file's exact colour space. [0.2]

**Idempotent** — Doing it twice has the same effect as doing it once. [0.3]

**Imported target** — A CMake target for something CMake did not build, such as the downloaded `libpdfium.so`: it points at the file and carries its include folders. [1.2]

**`#include`** — A preprocessor instruction: paste the whole named file here. [1.1]

**Incremental update (PDF)** — Changing a PDF by appending objects at the end, leaving the original bytes untouched. [0.2]

**Install / export (CMake)** — `cmake --install` copies programs, libraries and headers to a prefix such as `/usr/local`; `install(EXPORT)` plus a config file lets other projects write `find_package(convert)`. [1.2]

**Job** — One requested operation (like `image.fit`) with its parameters, inputs, status and result. [0.3]

**Journal (`journalctl`)** — systemd's log store. A service's stdout and stderr land there; read them with `journalctl -u imagefixit-worker`. [1.3]

**JSON** — A text format for structured data: `{"key": "value", "list": [1, 2]}`. [0.3]

**Kernel** — The core of the operating system that owns memory, CPU, disks and network. Programs ask it for things through system calls. Linux is a kernel. [1.3]

**`LD_LIBRARY_PATH` / `LD_PRELOAD`** — Environment variables that change where the loader looks, or force a library to load first. Powerful and dangerous, so the sandbox clears the environment and sets them itself. [1.1]

**`ldconfig` / `/etc/ld.so.cache`** — `ldconfig` builds an index of where shared libraries are; the loader reads that index. Run it after installing a new `.so` such as `libpdfium.so`. [1.1]

**`ldd`** — A command that lists the shared libraries a program needs and where each will be found, or `not found`. [1.1]

**Library** — Code that other code uses; it cannot run alone. [0.4]

**Linker (`ld`)** — The program that joins object files and libraries into one executable, filling every "call X" hole with an address. Fails with "undefined reference" when a hole has no answer. [1.1]

**`LISTEN` / `NOTIFY`** — PostgreSQL's built-in messaging. One connection listens on a channel; a `NOTIFY` on that channel wakes it. [0.3]

**Loader** — The libvips decoder for one file format (`jpegload`, `pngload`). Chosen by magic bytes. [0.2]

**Local Mode** — Processing inside the user's browser; nothing is uploaded. [0.1]

**Lossless / lossy** — Lossless compression gives back the exact original; lossy throws away detail for a smaller size. [0.2]

**Machine code** — The bytes a CPU actually runs. Produced by the compiler. [1.1]

**Macro** — A name the preprocessor replaces with text before compiling. Set in code with `#define` or from the build with `-D`. [1.1]

**Magic bytes** — The fixed bytes at the start of a file that identify its real format. [0.2]

**Metadata** — Data about data: EXIF, XMP, IPTC, ICC, comments. [0.2]

**Migration** — A numbered SQL file that changes the database schema one step at a time. [0.4]

**Monorepo** — One repository holding all the parts of a product. [0.4]

**Multipart (`multipart/form-data`)** — The standard way a browser sends files in an HTTP request. [0.3]

**Name mangling** — How a C++ compiler encodes namespace, name and parameter types into one symbol string, such as `_Z3addii` for `add(int, int)`. Change a parameter and the name changes. [1.1]

**Namespace (Linux)** — A kernel feature that gives a process its own private view of something (processes, network, files). bubblewrap uses them. [0.3]

**NEEDED** — The list inside an executable naming the shared libraries the loader must attach. Written by the linker. [1.1]

**Ninja** — A small, fast build runner. CMake writes `build.ninja`; Ninja runs the compile and link commands in parallel and only for what changed. [1.2]

**`nm`** — A command that lists the symbols in an object file or library: `T` = defined here, `U` = needed from elsewhere. [1.1]

**Object file (`.o`)** — The compiler's output for one source file: machine code plus a symbol table, with holes for anything defined elsewhere. [1.1]

**ODR (One Definition Rule)** — In one program, every class and inline function must have exactly one definition, the same in every file. Breaking it is often not reported by the compiler. [1.1]

**Orphan / zombie** — An orphan is a child whose parent died first; a zombie is a finished child its parent has not yet collected with `waitpid`. [1.3]

**PID (process ID)** — The number that identifies a running process. Every process also has a parent PID. [1.3]

**pimpl ("pointer to implementation")** — A class that holds only a pointer to a hidden struct, so its fields can change without breaking callers. `convert::Image` uses it. [1.1; in depth 1.5]

**Pipe** — A one-way channel between processes: bytes written at one end are read at the other. The daemon uses three per job. [1.3]

**Pixel** — One coloured dot in an image grid. [0.2]

**pkg-config** — An older, simple tool that answers "which compiler and linker flags does library X need?" from a `.pc` file. `pkg_check_modules(... IMPORTED_TARGET)` turns its answer into a CMake target. [1.2]

**Point (PDF)** — 1/72 of an inch. A4 = 595 × 842 points. [0.2]

**Polling** — Asking again and again ("is it done?") at intervals. The browser polls every 800 ms. [0.3]

**Polyglot file** — A file that is valid as two formats at once; used to trick programs. [0.2]

**`#pragma once`** — A line at the top of a header meaning "paste me at most once per translation unit". [1.1]

**Preprocessor** — Step 1 of a build: handles `#include`, `#define`, `#ifdef`, and produces a translation unit. [1.1]

**Preset (CMake)** — A named set of configure, build and test settings in `CMakePresets.json`: here `dev`, `asan` and `release`. [1.2]

**Privilege separation** — Splitting a system so the part that handles dangerous input has the fewest powers. [0.1]

**`prlimit`** — A Linux command that sets resource limits (memory, CPU seconds, file size, processes) on the program it starts. [0.3]

**Process** — A running instance of a program, with its own memory, open files and PID. [1.3]

**Receipt** — A signed, hash-chained statement: a job's input and output fingerprints and when the inputs were wiped. [0.1]

**Reproducible build** — The same source gives the same binary on any machine, at any time. Needs pinned tools, pinned dependency versions and verified downloads. [1.2]

**`Result<T>`** — The project's return type: either a value `T` or an `Error`. Built on C++23 `std::expected`. [0.4]

**RPATH** — A folder written inside an executable where the loader looks for shared libraries first. Build-tree binaries use one for `libpdfium.so`; CMake removes it at install. [1.1]

**Sandbox** — A restricted environment where a program can do very little harm. [0.1]

**Server Mode** — Processing on the ImageFixIt server, in the sandbox, in RAM. [0.1]

**Signal (SIGTERM, SIGINT, SIGKILL)** — A short message from the kernel to a process, usually "stop". SIGTERM and SIGINT can be caught for a clean stop; SIGKILL cannot. [1.3]

**Signal handler** — A function the kernel runs when a signal arrives, interrupting whatever the program was doing. It must do almost nothing; the daemon's only sets a flag. [1.3]

**Source code** — The text people write (`.cpp`, `.hpp`). [1.1]

**Static / shared library** — A static library (`.a`) is copied into each program when it is built; a shared library (`.so` on Linux, `.dll` on Windows) is loaded at run time and shared between programs. [0.4; in depth 1.1]

**stdin / stdout / stderr** — A program's standard input, output and error streams. The daemon sends the job on stdin and reads the result from stdout. [0.3]

**Stream (PDF)** — A block of binary data inside a PDF object: page drawing commands, an image, a font. [0.2]

**Supply-chain attack** — Tampering with something you download or depend on (a library, a package, a build tool) instead of attacking your code directly. Defended by pinning versions and checking hashes. [1.2]

**Sweeper** — The daemon's periodic task that expires old jobs and deletes their folders. [0.3]

**Symbol** — A name the linker works with: a function or global variable, in its mangled form. [1.1]

**System call** — A request from a program to the kernel: open a file, start a process, send bytes. [1.3]

**systemd** — Ubuntu's PID 1: starts services at boot, runs them as a chosen user, restarts them after crashes, collects their logs and confines them. [1.3]

**Target (CMake)** — One thing CMake builds or knows about: a library or a program. Requirements are attached to targets and flow along `target_link_libraries`. [1.2]

**tmpfs** — A filesystem that lives in RAM. Nothing is written to disk; a reboot empties it. [0.1]

**Translation unit** — One `.cpp` file after the preprocessor has pasted in all its headers. The compiler works on one at a time. [1.1]

**Trigger (SQL)** — Code the database runs automatically when a row changes. Here it sends `NOTIFY` when a job becomes `queued`. [0.3]

**Umask** — Permission bits always removed from newly created files. `UMask=0027` turns a requested 0666 into 0640. [1.3]

**Undefined reference** — The linker's error: something was declared (promised) but no object file or library defines it, or its mangled name differs. [1.1]

**Usage requirements (PUBLIC / PRIVATE / INTERFACE)** — What a target needs and what its users also need. PRIVATE: only me. PUBLIC: me and my users. INTERFACE: only my users. A static library's PRIVATE libraries still reach the final link. [1.2]

**User (Linux) / service user** — Every process runs as a user, and files check that user. Both services run as `imagefixit`, which nobody can log in as. [1.3]

**`volatile std::sig_atomic_t`** — The variable type a signal handler may safely write. `volatile` makes the main loop re-read it from memory every time. [1.3]

**`waitpid`** — Waits for a child to end and reports how: a normal exit with a code (`WIFEXITED`, `WEXITSTATUS`) or a killing signal (`WIFSIGNALED`, `WTERMSIG`). [1.3]

**Web Worker** — A background thread in the browser, so heavy work does not freeze the page. [0.1]
