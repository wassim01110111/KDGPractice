"use strict";

function resolveMockExamPackagePath(subjectId, file) {
  const raw = String(file ?? "")
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "");
  if (!raw || raw.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(raw))
    return null;

  const root = "content/packages/";
  const path = raw.startsWith(root)
    ? raw
    : raw.startsWith(`${subjectId}/`)
      ? `${root}${raw}`
      : `${root}${subjectId}/${raw}`;
  const segments = path.split("/");
  if (
    segments.some((segment) => !segment || segment === "." || segment === "..")
  )
    return null;
  return path;
}

function normalizeMockExamFiles(map) {
  return Object.entries(map || {}).map(([id, entry]) => {
    const rawTerms = Array.isArray(entry?.terms)
      ? entry.terms.map((term, index) => [null, term, index])
      : entry?.terms && typeof entry.terms === "object"
        ? Object.entries(entry.terms).map(([name, term], index) => [
            name,
            term,
            index,
          ])
        : [];

    const terms = rawTerms.map(([termKey, term, index]) => {
      const value =
        term && typeof term === "object" && !Array.isArray(term) ? term : {};
      const label = String(
        value.name ?? value.label ?? termKey ?? `Term ${index + 1}`,
      );
      const exams = (Array.isArray(value.exams) ? value.exams : []).map(
        (exam, examIndex) => {
          const record = typeof exam === "string" ? { file: exam } : exam || {};
          const file = String(record.file ?? "").trim();
          const time = Number(record.time);
          return {
            ...record,
            file,
            path: resolveMockExamPackagePath(id, file),
            title: String(
              record.title ?? record.name ?? `Mock Exam ${examIndex + 1}`,
            ),
            time: Number.isFinite(time) && time > 0 ? time : null,
          };
        },
      );
      return { ...value, label, exams };
    });

    return {
      ...entry,
      id,
      title: String(
        entry?.title ??
          entry?.name ??
          id.replace(/[-_]+/g, " ").replace(/\b[a-z]/g, (c) => c.toUpperCase()),
      ),
      terms,
    };
  });
}

function normalizeLibrary(map) {
  const isSingleSubject = Boolean(
    map &&
    typeof map === "object" &&
    !Array.isArray(map) &&
    typeof map.title === "string" &&
    (Array.isArray(map.terms) ||
      (map.terms && typeof map.terms === "object") ||
      map.file),
  );

  const entries = isSingleSubject
    ? [[map.id || map.slug || "relational-database", map]]
    : Object.entries(map || {});

  return entries.map(([id, entry]) => {
    const resolveFile = (file) =>
      file ? `reference/${id}/${file}` : undefined;

    let terms;

    if (Array.isArray(entry?.terms)) {
      terms = entry.terms.map((t, i) =>
        typeof t === "string"
          ? { label: `Term ${i + 1}`, file: resolveFile(t) }
          : {
              ...t,
              label: t?.name ?? t?.label ?? `Term ${i + 1}`,
              file: resolveFile(t?.file),
            },
      );
    } else if (entry?.terms && typeof entry.terms === "object") {
      terms = Object.entries(entry.terms)
        .map(([label, t]) => ({
          ...(t && typeof t === "object" && !Array.isArray(t) ? t : {}),
          label,
          file: resolveFile(typeof t === "string" ? t : t?.file),
        }))
        .sort((x, y) =>
          x.label.localeCompare(y.label, undefined, { numeric: true }),
        );
    } else {
      terms = entry?.file
        ? [{ label: "Term 1", file: resolveFile(entry.file) }]
        : [];
    }

    const defaultPackageId = entry?.packageId ?? entry?.exercisePackageId;

    terms = terms.map((t) => ({
      ...t,
      packageId: t.packageId ?? t.exercisePackageId ?? defaultPackageId,
    }));

    return {
      ...entry,
      id,
      terms: terms.filter((t) => t.file),
    };
  });
}
// Startup is split into two stages so the app never has to block on the slow
// part:
//   manifestReady - content/manifest.json is parsed. The Summaries page only
//                   needs this, so it can be shown straight away.
//   contentReady  - every exercise package is fetched and validated and saved
//                   attempts/drafts are restored. Practice, Exam, Mock exam,
//                   Progress, Sandbox, Canvas and Learning wait for this one.
// Both promises always resolve (never reject); failures end up in S.errors.
let resolveManifestReady = () => {};
let resolveContentReady = () => {};
const manifestReady = new Promise((resolve) => (resolveManifestReady = resolve));
const contentReady = new Promise((resolve) => (resolveContentReady = resolve));
let contentIsReady = false;
contentReady.then(() => (contentIsReady = true));

// The loading panel lives outside any page: a page that needs the data mounts
// this same element, so its progress keeps updating wherever it is shown.
const contentProgress = createLoadingProgress({
  title: "Preparing your practice library",
  detail: "Loading the content manifest…",
  value: null,
  className: "startup-loading-progress",
});

// Run `worker(item, index)` over `items` with at most `limit` in flight. The
// results keep the order of `items`, whatever order the requests finish in.
async function mapConcurrent(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, lane),
  );
  return results;
}

// Hand the main thread back so scrolling, clicks and typing stay smooth while
// the background load keeps working. (requestAnimationFrame is not used here:
// it is paused in background tabs, which would stall the load.)
const yieldToMain = () =>
  typeof globalThis.scheduler?.yield === "function"
    ? globalThis.scheduler.yield()
    : new Promise((resolve) => setTimeout(resolve, 0));

const PACKAGE_FETCH_CONCURRENCY = 12;

async function loadContent() {
  S.exercises = [];
  S.datasets = {};
  S.errors = [];
  S.packages = [];

  // Until the first route is drawn, show the panel so the page is never blank.
  document.getElementById("main")?.replaceChildren(contentProgress.element);
  const startupProgress = contentProgress;

  const ctx = {
    seenIds: new Set(),
    datasetIds: new Set(),
    schemaVersion: 1,
  };

  const files = [];

  // Saved data does not depend on the manifest or the packages, so read it
  // while the network requests are in flight instead of after them.
  const savedReads = Promise.all([
    kv.get("imported", []),
    kv.get("attempts", []),
    kv.get("xpRewards", {}),
    kv.get("savedForLater", {}),
  ]);
  savedReads.catch(() => {}); // surfaced where it is awaited below

  try {
    const manifest = await (
      await fetchAppResource("content/manifest.json")
    ).json();

    if (!compatibleManifest(manifest))
      throw new Error(
        `Incompatible manifest schema version ${manifest.schemaVersion}; supported: ${ctx.schemaVersion}`,
      );

    // Packages and the document libraries are objects keyed by ID. Each
    // library entry contains an ordered list of per-term Markdown/HTML files.
    S.manifest = {
      ...manifest,
      referenceFiles: normalizeLibrary(manifest.referenceFiles),
      canvasFiles: normalizeLibrary(manifest.canvasFiles),
      learningFiles: normalizeLibrary(manifest.learningFiles),
      mockExamFiles: normalizeMockExamFiles(manifest.mockExamFiles),
    };
    // The Summaries can be shown from here on; the packages load behind them.
    resolveManifestReady();

    const packageEntries = Object.entries(manifest.packages || {});
    const mockExamReferences = S.manifest.mockExamFiles.flatMap((subject) =>
      subject.terms.flatMap((term, termIndex) =>
        term.exams.map((exam, examIndex) => ({
          subjectId: subject.id,
          termIndex,
          examIndex,
          path: exam.path,
        })),
      ),
    );
    const mockExamPaths = new Set(
      mockExamReferences.map((item) => item.path).filter(Boolean),
    );

    // One job per distinct package file, in the same order the sequential
    // loader used (declared packages first, then mock-exam-only files), so
    // duplicate-ID handling and error order do not change.
    const jobs = [];
    const queuedPaths = new Set();
    for (const [manifestId, entry] of packageEntries) {
      for (const f of entry.files || []) {
        const loc = "content/packages/" + manifestId + "/" + f;
        if (queuedPaths.has(loc)) continue;
        queuedPaths.add(loc);
        jobs.push({
          loc,
          packageId: manifestId,
          entry,
          mockExam: mockExamPaths.has(loc),
          failure: "Cannot load or parse: ",
        });
      }
    }
    // Mock exam files are full exercise packages too, but may be listed only
    // under mockExamFiles rather than packages. They go through addPackage()
    // below so validation, datasets, and exercise types behave exactly as they
    // do for ordinary packages.
    for (const reference of mockExamReferences) {
      const loc = reference.path;
      if (!loc) {
        jobs.push({
          invalid: {
            file: `mockExamFiles.${reference.subjectId}`,
            id: "(file)",
            field: "file",
            msg: "Mock exam entry has an empty or unsafe package file path.",
          },
        });
        continue;
      }
      if (queuedPaths.has(loc)) continue;
      queuedPaths.add(loc);
      jobs.push({
        loc,
        packageId: reference.subjectId,
        entry: manifest.packages?.[reference.subjectId] || {},
        mockExam: true,
        failure: "Cannot load mock exam package: ",
      });
    }

    const totalPackageFiles = jobs.filter((job) => !job.invalid).length;
    let loadedPackageFiles = 0;
    startupProgress.update({
      title: "Loading exercise packages",
      detail: totalPackageFiles
        ? `Found ${totalPackageFiles} content package file${totalPackageFiles === 1 ? "" : "s"}.`
        : "No bundled exercise packages were listed; restoring saved work…",
      value: totalPackageFiles ? 5 : 80,
    });

    // Fetch and parse every package in parallel. Each job reports its own
    // result (a file or an error); they are merged afterwards in job order.
    const outcomes = await mapConcurrent(
      jobs,
      PACKAGE_FETCH_CONCURRENCY,
      async (job) => {
        if (job.invalid) return { error: job.invalid };
        try {
          const r = await fetchAppResource(job.loc);
          if (!r.ok) throw new Error("HTTP " + r.status);
          const pkg = await r.json();
          return {
            file: {
              name: job.loc,
              src: "bundled",
              // The package file's own packageId/version win; the manifest
              // entry fills them in when the file omits them.
              pkg: {
                packageId: job.packageId,
                version: job.entry.version,
                ...pkg,
                canvas: pkg.canvas ?? job.entry.canvas,
              },
              mockExam: job.mockExam,
            },
          };
        } catch (e) {
          return {
            error: {
              file: job.loc,
              id: "(file)",
              field: "$",
              msg: job.failure + e.message,
            },
          };
        } finally {
          if (!job.invalid) {
            loadedPackageFiles++;
            startupProgress.update({
              detail: `Loaded ${loadedPackageFiles} of ${totalPackageFiles} package files…`,
              value: totalPackageFiles
                ? 5 + (loadedPackageFiles / totalPackageFiles) * 70
                : 80,
            });
          }
        }
      },
    );
    for (const outcome of outcomes) {
      if (outcome.file) files.push(outcome.file);
      else S.errors.push(outcome.error);
    }
  } catch (e) {
    S.errors.push({
      file: "content/manifest.json",
      id: "(manifest)",
      field: "$",
      msg: e.message,
    });

    S.manifest = {
      packages: {},
      referenceFiles: [],
      canvasFiles: [],
      learningFiles: [],
      mockExamFiles: [],
    };
    resolveManifestReady();
    startupProgress.update({
      title: "Restoring available practice content",
      detail:
        "The content manifest could not be loaded; continuing with saved/imported content…",
      value: 80,
    });
  }

  startupProgress.update({
    title: "Restoring saved progress",
    detail: "Loading imported packages and saved attempts…",
    value: 80,
  });
  // Already requested at the top; normally finished long before this point.
  const [importedPackages, storedAttemptsRaw, savedRewards, savedForLater] =
    await savedReads;
  for (const p of importedPackages) {
    files.push({
      name: p.name,
      src: "imported",
      pkg: p.pkg,
    });
  }

  startupProgress.update({
    title: "Preparing the exercise library",
    detail: `Validating ${files.length} bundled and imported package${files.length === 1 ? "" : "s"}…`,
    value: 76,
  });
  // Validation is CPU work on the main thread. Work in ~10 ms slices and hand
  // the thread back between them so the page the person is reading stays
  // responsive while this runs in the background.
  let sliceStart = performance.now();
  for (let index = 0; index < files.length; index++) {
    addPackage(files[index], ctx);
    startupProgress.update({
      detail: `Validated ${index + 1} of ${files.length} packages…`,
      value: files.length ? 76 + ((index + 1) / files.length) * 8 : 84,
    });
    if (performance.now() - sliceStart > 10) {
      await yieldToMain();
      sliceStart = performance.now();
    }
  }

  const storedAttempts = storedAttemptsRaw;

  const exercisesById = new Map();

  for (const ex of S.exercises) {
    if (!exercisesById.has(ex.id)) {
      exercisesById.set(ex.id, []);
    }

    exercisesById.get(ex.id).push(ex);
  }

  const exercisesByKey = new Map(S.exercises.map((ex) => [keyOf(ex), ex]));

  const latest = new Map();
  const everIncorrectByKey = new Set();

  for (const a of storedAttempts) {
    if (a && typeof a.id === "string") {
      const ex =
        typeof a.key === "string"
          ? exercisesByKey.get(a.key)
          : exercisesById.get(a.id)?.length === 1
            ? exercisesById.get(a.id)[0]
            : null;

      const key = ex ? keyOf(ex) : typeof a.key === "string" ? a.key : null;

      if (key && (a.correct === false || a.everIncorrect === true))
        everIncorrectByKey.add(key);

      if (key && (!latest.has(key) || a.t >= latest.get(key).t)) {
        latest.set(key, {
          key,
          packageId: ex?.packageId || a.packageId,
          id: ex?.id || a.id,
          t: a.t,
          correct: a.correct,
          mode: a.mode,
        });
      }
    }
  }

  S.attempts = [...latest.values()].map((attempt) => ({
    ...attempt,
    // Older stored data may contain multiple attempts per exercise. Preserve
    // any past incorrect result when compacting that history to the latest row.
    everIncorrect:
      everIncorrectByKey.has(attempt.key) || attempt.correct === false,
  }));

  S.xpRewards =
    savedRewards &&
    typeof savedRewards === "object" &&
    !Array.isArray(savedRewards)
      ? savedRewards
      : {};

  S.savedForLater =
    savedForLater &&
    typeof savedForLater === "object" &&
    !Array.isArray(savedForLater)
      ? savedForLater
      : {};

  let migratedRewards = false;

  for (const a of S.attempts) {
    const ex = exercisesByKey.get(a.key);

    if (a.correct && ex && !S.xpRewards[a.key]) {
      S.xpRewards[a.key] = {
        xp: xpFor(ex),
        difficulty: ex.difficulty,
        earnedAt: a.t,
      };

      migratedRewards = true;
    }
  }

  if (migratedRewards) {
    await kv.set("xpRewards", S.xpRewards);
  }

  if (S.attempts.length) {
    await kv.set("attempts", S.attempts);
  } else if (storedAttempts.length) {
    await kv.del("attempts");
  }

  S.drafts = {};
  startupProgress.update({
    title: "Restoring saved answers",
    detail: `Checking saved drafts for ${S.exercises.length} exercises…`,
    value: 86,
  });
  let restoredDrafts = 0;
  const totalDrafts = S.exercises.length;

  await Promise.all(
    S.exercises.map(async (ex) => {
      const key = keyOf(ex);

      let answer = await kv.get("draft:" + key, undefined);

      if (answer === undefined && exercisesById.get(ex.id)?.length === 1) {
        answer = await kv.get("draft:" + ex.id, undefined);

        if (answer !== undefined) {
          await kv.set("draft:" + key, answer);
          await kv.del("draft:" + ex.id);
        }
      }

      if (answer !== undefined) {
        S.drafts[key] = answer;
      }
      restoredDrafts++;
      if (totalDrafts) {
        startupProgress.update({
          detail: `Restored ${restoredDrafts} of ${totalDrafts} saved drafts…`,
          value: 86 + (restoredDrafts / totalDrafts) * 13,
        });
      }
    }),
  );
  startupProgress.complete(`${S.exercises.length} exercises ready.`);
  resolveContentReady();
}
// Exercise packages use one public grading schema. Core's validator and the
// original OS grader still consume the previous field names, so adapt only at
// that boundary while keeping S.exercises in the canonical shape.
function normalizeExerciseCheck(check, kind = "generic") {
  if (!check || typeof check !== "object" || Array.isArray(check)) return check;
  const next = { ...check };
  if (Object.prototype.hasOwnProperty.call(next, "expectedRegex")) {
    if (!Object.prototype.hasOwnProperty.call(next, "expected"))
      next.expected = next.expectedRegex;
    delete next.expectedRegex;
    next.regex = true;
  }
  if (kind === "java") {
    const matcher = String(next.matcher ?? "").toLowerCase();
    if (matcher) {
      next.regex = matcher === "regex";
      if (matcher === "contains") next.contains = true;
      else if (matcher === "regex" || matcher === "exact") delete next.contains;
      if (["regex", "contains", "exact"].includes(matcher)) delete next.matcher;
    } else {
      next.regex = next.regex === true;
    }
  } else if (kind === "terminal") {
    next.regex = next.regex === true;
  }
  return next;
}

function normalizeExercisePackageSchema(pkg) {
  if (
    !pkg ||
    typeof pkg !== "object" ||
    !pkg.exercises ||
    typeof pkg.exercises !== "object" ||
    Array.isArray(pkg.exercises)
  )
    return pkg;

  const exercises = Object.fromEntries(
    Object.entries(pkg.exercises).map(([id, raw]) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return [id, raw];
      const exercise = { ...raw };
      const type = exercise.type;
      const serviceKey =
        type === "java-ex" ? "java" : type === "terminal" ? "terminal" : null;

      // Java and terminal keep their distinct runtime settings nested, while
      // shared exercise content (checks, solution, explanation) lives at root.
      if (
        serviceKey &&
        exercise[serviceKey] &&
        typeof exercise[serviceKey] === "object"
      ) {
        const service = { ...exercise[serviceKey] };
        if (!Array.isArray(exercise.checks) && Array.isArray(service.checks))
          exercise.checks = service.checks;
        delete service.checks;
        if (exercise.solution === undefined && service.solution !== undefined)
          exercise.solution = service.solution;
        delete service.solution;
        if (service.explanation !== undefined) {
          if (exercise.explanation === undefined) {
            exercise.explanation = service.explanation;
          } else if (
            type === "java-ex" &&
            exercise.explanation !== service.explanation
          ) {
            service.gradingExplanation = service.explanation;
          }
          delete service.explanation;
        }
        exercise[serviceKey] = service;
      }

      if (
        type === "sql-query" &&
        exercise.solution === undefined &&
        exercise.referenceSolution !== undefined
      ) {
        exercise.solution = exercise.referenceSolution;
      }
      delete exercise.referenceSolution;

      // `expected` was overloaded for check collections; it is now always
      // called `checks`. Command answers are normalized to expected/regex rows.
      if (exercise.checks === undefined && exercise.expected !== undefined) {
        const expected = exercise.expected;
        exercise.checks =
          type === "command-text" &&
          expected &&
          typeof expected === "object" &&
          !Array.isArray(expected)
            ? [
                ...(expected.accepted || []).map((value) => ({
                  expected: value,
                  regex: false,
                })),
                ...(expected.patterns || []).map((value) => ({
                  expected: value,
                  regex: true,
                })),
              ]
            : expected;
      }
      delete exercise.expected;

      if (exercise.expectedRegex !== undefined) {
        const rows = Array.isArray(exercise.checks) ? [...exercise.checks] : [];
        rows.push({ expected: exercise.expectedRegex, regex: true });
        exercise.checks = rows;
        delete exercise.expectedRegex;
      }

      if (Array.isArray(exercise.checks)) {
        exercise.checks = exercise.checks.map((check) =>
          normalizeExerciseCheck(
            check,
            type === "java-ex"
              ? "java"
              : type === "terminal"
                ? "terminal"
                : "generic",
          ),
        );
      }

      // The common optional fields are stable even for older imported files.
      if (exercise.hints == null) exercise.hints = [];
      else if (typeof exercise.hints === "string")
        exercise.hints = [exercise.hints];
      return [id, exercise];
    }),
  );
  return { ...pkg, exercises };
}

function commandChecksAsLegacyExpected(checks) {
  const rows = Array.isArray(checks) ? checks : [];
  return {
    accepted: rows
      .filter((check) => check && check.regex !== true)
      .map((check) => check.expected),
    patterns: rows
      .filter((check) => check && check.regex === true)
      .map((check) => ({ regex: check.expected, flags: check.flags || "" })),
  };
}

// Add old aliases for the legacy Core functions without leaking the old schema
// back into the canonical in-memory exercise objects.
function exerciseWithCoreAliases(exercise) {
  const adapted = { ...exercise };
  // Only exercise types whose legacy Core contract used root `expected` need
  // that alias. Java and terminal checks belonged inside their service block.
  if (
    ["matching", "table-fill"].includes(adapted.type) &&
    adapted.checks !== undefined &&
    adapted.expected === undefined
  ) {
    // These new exercise types deliberately keep their checks as structured
    // objects (matches / fields); do not flatten them into legacy arrays.
    adapted.expected = adapted.checks;
  } else if (
    adapted.checks !== undefined &&
    adapted.expected === undefined &&
    adapted.type !== "java-ex" &&
    adapted.type !== "terminal"
  ) {
    adapted.expected =
      adapted.type === "command-text"
        ? commandChecksAsLegacyExpected(adapted.checks)
        : adapted.checks;
  }
  if (
    adapted.type === "sql-query" &&
    adapted.solution !== undefined &&
    adapted.referenceSolution === undefined
  )
    adapted.referenceSolution = adapted.solution;
  if (adapted.type === "java-ex") {
    const java = { ...(adapted.java || {}) };
    java.checks = adapted.checks ?? java.checks;
    java.solution = adapted.solution ?? java.solution;
    java.explanation =
      java.gradingExplanation ?? adapted.explanation ?? java.explanation;
    adapted.java = java;
  } else if (adapted.type === "terminal") {
    const terminal = { ...(adapted.terminal || {}) };
    terminal.checks = adapted.checks ?? terminal.checks;
    terminal.solution = adapted.solution ?? terminal.solution;
    terminal.explanation = adapted.explanation ?? terminal.explanation;
    adapted.terminal = terminal;
  }
  return adapted;
}

function packageForCoreValidation(pkg) {
  const legacy = {
    ...pkg,
    exercises: Object.fromEntries(
      Object.entries(pkg.exercises || {}).map(([id, exercise]) => {
        if (
          !exercise ||
          typeof exercise !== "object" ||
          Array.isArray(exercise)
        )
          return [id, exercise];
        const adapted = exerciseWithCoreAliases(exercise);
        if (adapted.type === "java-ex") {
          const java = { ...(adapted.java || {}) };
          if (Array.isArray(java.checks))
            java.checks = java.checks.map((check) => {
              const next = { ...check };
              const matcher =
                next.regex === true
                  ? "regex"
                  : next.contains === true
                    ? "contains"
                    : "";
              delete next.regex;
              delete next.contains;
              if (matcher) next.matcher = matcher;
              return next;
            });
          adapted.java = java;
          delete adapted.checks;
          delete adapted.solution;
          if (java.gradingExplanation !== undefined) {
            java.explanation = java.gradingExplanation;
            delete java.gradingExplanation;
            adapted.java = java;
          } else {
            delete adapted.explanation;
          }
        } else if (adapted.type === "terminal") {
          const terminal = { ...(adapted.terminal || {}) };
          if (Array.isArray(terminal.checks))
            terminal.checks = terminal.checks.map((check) => {
              const next = { ...check };
              if (next.regex === false) delete next.regex;
              return next;
            });
          adapted.terminal = terminal;
          delete adapted.checks;
          delete adapted.solution;
          delete adapted.explanation;
        } else if (adapted.type === "sql-query") {
          delete adapted.solution;
        } else {
          delete adapted.checks;
        }
        return [id, adapted];
      }),
    ),
  };
  return legacy;
}

function gradeExerciseAnswer(exercise, answer) {
  return gradeOS(exerciseWithCoreAliases(exercise), answer);
}

function hasSimilarExerciseAnswer(exercise, answer) {
  return hasSimilarOSAnswer(exerciseWithCoreAliases(exercise), answer);
}

// Hints are optional package content. Normalize them before validation so
// packages created before hints were introduced (or deliberately omitting
// them) remain valid. Keep malformed non-string/non-array values unchanged so
// package validation can still report genuinely invalid data.
function normalizeOptionalExerciseHints(pkg) {
  if (
    !pkg ||
    typeof pkg !== "object" ||
    !pkg.exercises ||
    typeof pkg.exercises !== "object" ||
    Array.isArray(pkg.exercises)
  )
    return pkg;

  return {
    ...pkg,
    exercises: Object.fromEntries(
      Object.entries(pkg.exercises).map(([id, exercise]) => {
        if (
          !exercise ||
          typeof exercise !== "object" ||
          Array.isArray(exercise)
        )
          return [id, exercise];

        // All exercise types use one shared top-level `hints` field.
        // Terminal configuration is reserved for runtime/filesystem settings.
        const hints = exercise.hints;
        return [
          id,
          {
            ...exercise,
            hints:
              hints == null
                ? []
                : Array.isArray(hints)
                  ? hints
                  : typeof hints === "string"
                    ? [hints]
                    : hints,
          },
        ];
      }),
    ),
  };
}

function addPackage(f, ctx) {
  const c = {
    ...ctx,
    seenIds: new Set(ctx.seenIds),
    datasetIds: new Set(ctx.datasetIds),
  };

  // A question may omit `hints`; the practice UI simply hides the hint
  // control for an empty list.
  const pkg = normalizeOptionalExerciseHints(
    normalizeExercisePackageSchema(f.pkg),
  );

  const validationPkg = packageForCoreValidation(pkg);
  const errs = validatePackage(validationPkg, f.name, c);

  if (errs.length) {
    S.errors.push(...errs);
    return errs;
  }

  ctx.seenIds = c.seenIds;

  // Datasets and exercises are objects keyed by ID; the key becomes `id`.
  for (const [id, d] of Object.entries(pkg.datasets || {})) {
    S.datasets[id] = { ...d, id };
    ctx.datasetIds.add(id);
  }

  // Package-level metadata is copied onto exercises so filtering and routing
  // stay consistent for bundled and imported packages. A per-exercise canvas
  // value may override the package default.
  const packageTerm = Number.isInteger(pkg.term) ? pkg.term : null;
  const packageCanvas = pkg.canvas ?? f.canvas ?? null;
  const exercises = Object.entries(pkg.exercises || {}).map(([id, ex]) => ({
    ...ex,
    id,
    // Java is a programming-fundamentals subject, not a separate course tab.
    course: pkg.course,
    term: packageTerm,
    canvas: ex.canvas ?? packageCanvas,
    packageId: pkg.packageId,
    sourceFile: f.name,
    mockExam: f.mockExam === true,
    key: exerciseKey({ id }, pkg.packageId),
  }));
  S.exercises.push(...exercises);

  S.packages.push({
    name: f.name,
    src: f.src,
    id: pkg.packageId,
    version: pkg.version,
    term: packageTerm,
    canvas: packageCanvas,
    mockExam: f.mockExam === true,
    n: exercises.length,
  });

  Object.assign(ctx, {
    seenIds: c.seenIds,
    datasetIds: c.datasetIds,
  });

  return [];
}

// Render package-loading and package-validation problems visibly on every page.
// Each message is inserted as text (not HTML) so package contents cannot inject markup.
function packageLoadErrorPanel() {
  if (!Array.isArray(S.errors) || S.errors.length === 0) return null;

  const describeError = (error) => {
    if (typeof error === "string") {
      return h("li", {}, h("p", {}, error));
    }

    const context = [
      error?.file || error?.name || "",
      error?.id && !["(file)", "(manifest)"].includes(error.id)
        ? `Question ${error.id}`
        : "",
      error?.field && error.field !== "$" ? `Field ${error.field}` : "",
    ]
      .filter(Boolean)
      .join(" \u00B7 ");
    const reason =
      error?.msg ||
      error?.message ||
      (error == null
        ? "The package could not be loaded for an unknown reason."
        : "");

    let fallback = "";
    if (!reason) {
      try {
        fallback = JSON.stringify(error);
      } catch {
        fallback = String(error);
      }
    }

    return h(
      "li",
      {},
      context ? h("strong", {}, context) : "",
      h(
        "p",
        {},
        String(
          reason ||
            fallback ||
            "The package could not be loaded for an unknown reason.",
        ),
      ),
    );
  };

  const count = S.errors.length;
  return h(
    "section",
    {
      class: "package-load-errors",
      role: "alert",
      "aria-labelledby": "package-load-errors-title",
    },
    h(
      "h2",
      { id: "package-load-errors-title", class: "bad" },
      "Some exercise packages could not be loaded",
    ),
    h(
      "p",
      {},
      `The app loaded the available content, but ${count} package issue${count === 1 ? "" : "s"} occurred. Details:`,
    ),
    h("ul", {}, ...S.errors.map(describeError)),
  );
}

// ---------- SQL engine ----------
// PGlite runs in a dedicated Web Worker (see pglite-loader.js). Keep complete
// dataset operations in a single queue: the worker owns one PostgreSQL
// connection, and a reset + dataset setup + query must never interleave with
// another exercise's work.
let databaseQueue = Promise.resolve();
const preparedDatasets = new Set();
let activeDatabaseToken = null;
const EMPTY_DATABASE_TOKEN = "__empty_public_schema__";
const databaseToken = (dataset) =>
  dataset ? `${dataset.id}@${dataset.version}` : EMPTY_DATABASE_TOKEN;
async function engine() {
  await (window.pgliteReady ||
    Promise.reject(new Error("PGlite worker loader missing")));
  if (!window.PGlite) throw new Error("PGlite worker is unavailable");
  return window.PGlite;
}
async function resetDatabase(db, ds) {
  // Recreate public for each operation. Without datasetId, leave it empty;
  // never infer or load a dataset that the exercise did not request.
  await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  if (ds && typeof ds.sql === "string" && ds.sql.trim()) {
    await db.exec(ds.sql);
    preparedDatasets.add(ds.id + "@" + ds.version);
  }
  activeDatabaseToken = databaseToken(ds);
}
function withFreshDb(ds, task) {
  const operation = databaseQueue.then(async () => {
    const db = await engine();
    await resetDatabase(db, ds);
    return task(db);
  });
  // Keep the queue usable after a failed query/setup while returning the
  // original rejection to the caller.
  databaseQueue = operation.catch(() => {});
  return operation;
}
// Sandbox queries share the existing PGlite worker but keep the selected
// dataset live between runs. Exercise queries continue to use withFreshDb().
function withPersistentDb(ds, task, forceReset = false) {
  const operation = databaseQueue.then(async () => {
    const db = await engine();
    if (forceReset || activeDatabaseToken !== databaseToken(ds))
      await resetDatabase(db, ds);
    return task(db);
  });
  databaseQueue = operation.catch(() => {});
  return operation;
}
const dbIsWarm = (ex) => {
  const ds = ex?.datasetId ? S.datasets[ex.datasetId] : null;
  return ds
    ? preparedDatasets.has(ds.id + "@" + ds.version)
    : activeDatabaseToken === EMPTY_DATABASE_TOKEN;
};
function describeSqlError(e, sql) {
  let msg = e.message;
  const pos = parseInt(e.position, 10);
  if (Number.isFinite(pos) && pos > 0) {
    const before = sql.slice(0, pos - 1);
    const line = before.split("\n").length;
    const col = pos - 1 - before.lastIndexOf("\n"); // 1-based
    const text = sql.split("\n")[line - 1] ?? "";
    msg += `\n\nLine ${line}, column ${col}:\n${text}\n${" ".repeat(col - 1)}^`;
  }
  if (e.hint) msg += `\n\nHint: ${e.hint}`;
  return msg;
}
async function runSql(db, sql) {
  const r = await db.query(sql, [], { rowMode: "array" });
  return { fields: r.fields, rows: r.rows };
}
const KINDS = {
  SELECT: /^(select|with|values|table)\b/i,
  DML: /^(insert|update|delete)\b/i,
  DDL: /^(create|drop|alter|truncate)\b/i,
};
function stripSqlLeadingComments(sql) {
  let s = String(sql || "");
  while (true) {
    const next = s.replace(/^\s*(?:--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)/, "");
    if (next === s) break;
    s = next;
  }
  return s.trimStart();
}
function splitSqlStatements(sql) {
  const src = String(sql || "");
  const out = [];
  let start = 0;
  let i = 0;
  let quote = null;
  let dollarTag = null;
  let blockDepth = 0;

  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];

    if (blockDepth > 0) {
      if (ch === "/" && next === "*") {
        blockDepth++;
        i += 2;
      } else if (ch === "*" && next === "/") {
        blockDepth--;
        i += 2;
      } else {
        i++;
      }
      continue;
    }
    if (dollarTag) {
      if (src.startsWith(dollarTag, i)) {
        i += dollarTag.length;
        dollarTag = null;
      } else {
        i++;
      }
      continue;
    }
    if (quote) {
      if (ch === quote) {
        if (next === quote) i += 2;
        else {
          quote = null;
          i++;
        }
      } else {
        i++;
      }
      continue;
    }

    if (ch === "-" && next === "-") {
      const nl = src.indexOf("\n", i + 2);
      i = nl === -1 ? src.length : nl + 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      blockDepth = 1;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      i++;
      continue;
    }
    if (ch === "$") {
      const m = src.slice(i).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/);
      if (m) {
        dollarTag = m[0];
        i += dollarTag.length;
        continue;
      }
    }
    if (ch === ";") {
      const chunk = src.slice(start, i);
      if (stripSqlLeadingComments(chunk)) out.push(chunk.trim());
      start = i + 1;
      i++;
      continue;
    }
    i++;
  }
  const tail = src.slice(start);
  if (stripSqlLeadingComments(tail)) out.push(tail.trim());
  return out;
}
function classifySqlStatement(statement) {
  const s = stripSqlLeadingComments(statement).replace(/^\(+\s*/, "");
  for (const [kind, re] of Object.entries(KINDS)) {
    if (re.test(s)) return kind;
  }
  return null;
}
function isSelectOnlyExercise(ex) {
  const ok = ex?.allowedStatementKinds;
  if (!Array.isArray(ok) || !ok.length) return true;
  return ok.every((k) => String(k).toUpperCase() === "SELECT");
}
function checkKind(ex, sql) {
  const ok =
    Array.isArray(ex?.allowedStatementKinds) && ex.allowedStatementKinds.length
      ? ex.allowedStatementKinds.map((k) => String(k).toUpperCase())
      : ["SELECT"];
  const statements = splitSqlStatements(sql);
  if (!statements.length) {
    throw new Error("No SQL statement was provided.");
  }
  if (isSelectOnlyExercise(ex) && statements.length > 1) {
    throw new Error(
      `Only ${ok.join("/")} statements are allowed for this exercise. Run one statement at a time.`,
    );
  }
  for (const stmt of statements) {
    const kind = classifySqlStatement(stmt);
    if (!kind || !ok.includes(kind)) {
      throw new Error(
        `Only ${ok.join("/")} statements are allowed for this exercise.${isSelectOnlyExercise(ex) ? " Run one statement at a time." : ""}`,
      );
    }
  }
  return statements;
}

function quoteIdent(ident) {
  return `"${String(ident).replace(/"/g, '""')}"`;
}
function formatStateCell(v) {
  if (v === null || v === undefined) return "NULL";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") return JSON.stringify(v);
  return Core.normNum(v);
}
async function snapshotDatabaseState(db, options = {}) {
  const includeConstraintNames = Boolean(options.compareConstraintNames);
  const state = new Map();

  const tablesRes = await db.query(
    `SELECT c.relname AS name, c.relkind AS kind
     FROM pg_class c
     JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v')
     ORDER BY c.relname`,
  );
  const tableNames = [];
  for (const row of tablesRes.rows) {
    const kindLabel = row.kind === "v" ? "view" : "table";
    state.set(`${kindLabel}:${row.name}`, `${kindLabel} ${row.name}`);
    if (row.kind !== "v") tableNames.push(row.name);
  }

  const viewsRes = await db.query(
    `SELECT viewname, pg_get_viewdef(format('%I.%I', schemaname, viewname)::regclass, true) AS def
     FROM pg_views
     WHERE schemaname = 'public'
     ORDER BY viewname`,
  );
  for (const row of viewsRes.rows) {
    state.set(`viewdef:${row.viewname}`, String(row.def || "").trim());
  }

  const colsRes = await db.query(
    `SELECT c.relname AS table_name,
            a.attname AS column_name,
            format_type(a.atttypid, a.atttypmod) AS data_type,
            a.attnotnull AS not_null,
            a.attidentity AS identity_mode,
            pg_get_expr(d.adbin, d.adrelid) AS default_expr
     FROM pg_attribute a
     JOIN pg_class c ON c.oid = a.attrelid
     JOIN pg_namespace n ON n.oid = c.relnamespace
     LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
     WHERE n.nspname = 'public'
       AND c.relkind IN ('r', 'p')
       AND a.attnum > 0
       AND NOT a.attisdropped
     ORDER BY c.relname, a.attnum`,
  );
  for (const row of colsRes.rows) {
    const identity =
      row.identity_mode === "a"
        ? "GENERATED ALWAYS AS IDENTITY"
        : row.identity_mode === "d"
          ? "GENERATED BY DEFAULT AS IDENTITY"
          : "";
    const def = row.default_expr ? `DEFAULT ${row.default_expr}` : "";
    const parts = [
      row.data_type,
      row.not_null ? "NOT NULL" : "NULL",
      identity,
      def,
    ].filter(Boolean);
    state.set(`column:${row.table_name}.${row.column_name}`, parts.join(" | "));
  }

  const consRes = await db.query(
    `SELECT c.relname AS table_name,
            con.conname AS name,
            con.contype AS type,
            con.convalidated AS validated,
            pg_get_constraintdef(con.oid, true) AS def
     FROM pg_constraint con
     JOIN pg_class c ON c.oid = con.conrelid
     JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public'
     ORDER BY c.relname, con.contype, pg_get_constraintdef(con.oid, true), con.conname`,
  );
  for (const row of consRes.rows) {
    // Validated is the normal PostgreSQL state. Keep the output concise and
    // only call out the exceptional state that still needs validation.
    const validationTag = row.validated ? "" : " [NOT VALID]";
    const normDef = `${row.def}${validationTag}`;
    const key = includeConstraintNames
      ? `constraint:${row.table_name}.${row.name}`
      : `constraint:${row.table_name}:${row.type}:${normDef}`;
    state.set(key, includeConstraintNames ? `${row.name}: ${normDef}` : normDef);
  }

  const seqRes = await db.query(
    `SELECT sequencename, start_value, min_value, max_value, increment_by, cycle
     FROM pg_sequences
     WHERE schemaname = 'public'
     ORDER BY sequencename`,
  );
  for (const row of seqRes.rows) {
    const liveRes = await db.query(
      `SELECT last_value, is_called FROM public.${quoteIdent(row.sequencename)}`,
    );
    const live = liveRes.rows[0] || {};
    state.set(
      `sequence:${row.sequencename}`,
      `start=${row.start_value}, inc=${row.increment_by}, min=${row.min_value}, max=${row.max_value}, cycle=${row.cycle}, last=${live.last_value ?? "NULL"}, called=${Boolean(live.is_called)}`,
    );
  }

  for (const tableName of tableNames) {
    const dataRes = await db.query(
      `SELECT * FROM public.${quoteIdent(tableName)}`,
      [],
      { rowMode: "array" },
    );
    const colNames = dataRes.fields.map((f) => f.name);
    const formattedRows = dataRes.rows
      .map((r) =>
        colNames
          .map((c, idx) => `${c}=${formatStateCell(r[idx])}`)
          .join(", "),
      )
      .sort();
    const counts = new Map();
    for (const line of formattedRows) {
      const idx = (counts.get(line) || 0) + 1;
      counts.set(line, idx);
      state.set(`row:${tableName}#${idx}:${line}`, line);
    }
  }
  return state;
}

function diffDatabaseStates(before, after) {
  const rows = [];
  for (const [key, val] of after.entries()) {
    if (!before.has(key)) {
      rows.push(["ADDED", key, val]);
    } else if (before.get(key) !== val) {
      rows.push(["CHANGED", key, `${before.get(key)} -> ${val}`]);
    }
  }
  for (const [key, val] of before.entries()) {
    if (!after.has(key)) {
      rows.push(["REMOVED", key, val]);
    }
  }
  // Preserve catalog order for table columns (attnum order). The change
  // summary groups by table and keeps this insertion order so columns read
  // in the same sequence as the CREATE TABLE definition. Grading compares
  // these diff rows without depending on their order.
  return {
    fields: [
      { name: "change", dataTypeID: 25 },
      { name: "object", dataTypeID: 25 },
      { name: "details", dataTypeID: 25 },
    ],
    rows,
  };
}

async function runStudent(ex, sql) {
  checkKind(ex, sql);
  const t0 = performance.now();
  const ds = ex?.datasetId ? S.datasets[ex.datasetId] : null;
  if (ex?.datasetId && !ds)
    throw new Error("The selected SQL dataset is unavailable.");
  if (isSelectOnlyExercise(ex)) {
    const res = await withFreshDb(ds, (db) => runSql(db, sql));
    return { res, ms: Math.round(performance.now() - t0), stateDiff: false };
  }
  const res = await withFreshDb(ds, async (db) => {
    const before = await snapshotDatabaseState(db, ex);
    await db.exec(sql);
    const after = await snapshotDatabaseState(db, ex);
    return diffDatabaseStates(before, after);
  });
  return { res, ms: Math.round(performance.now() - t0), stateDiff: true };
}
async function runSqlInRollbackTransaction(db, ds, sql) {
  let began = false;
  let result;
  try {
    await db.exec("BEGIN");
    began = true;
    result = { status: "fulfilled", value: await runSql(db, sql) };
  } catch (reason) {
    result = { status: "rejected", reason };
  }

  // A normal query (including DML/DDL) is rolled back to the dataset baseline.
  // Explicit transaction control can make PostgreSQL treat a later ROLLBACK
  // with no active transaction as a warning rather than an error, so those
  // scripts always receive a full dataset reset before the next query.
  const controlsTransaction = /\b(?:BEGIN|COMMIT|END|ROLLBACK)\b/i.test(sql);
  if (began && !controlsTransaction) {
    try {
      await db.exec("ROLLBACK");
    } catch {
      await resetDatabase(db, ds);
    }
  } else {
    await resetDatabase(db, ds);
  }
  return result;
}

async function gradeSqlOnDatabase(
  ex,
  sql,
  db,
  ds,
  startedAt = performance.now(),
  setupMs = 0,
) {
  const t0 = startedAt;
  let validationError = null;
  if (!String(sql || "").trim()) {
    validationError = new Error("No SQL answer was submitted.");
  } else {
    try {
      checkKind(ex, sql);
    } catch (error) {
      validationError = error;
    }
  }

  // SELECT-only exercises: run both queries inside one transaction using
  // SAVEPOINTs so transaction_timestamp() / TIMESTAMP 'now' / CURRENT_DATE
  // match identically between student and reference.
  if (isSelectOnlyExercise(ex)) {
    if (validationError)
      return {
        correct: false,
        error: validationError.message,
        setupMs,
        totalMs: Math.round(performance.now() - t0),
      };
    let student;
    let reference;
    try {
      await db.exec("BEGIN");
      await db.exec("SAVEPOINT sp_student");
      try {
        student = { status: "fulfilled", value: await runSql(db, sql) };
      } catch (reason) {
        student = { status: "rejected", reason };
      }
      await db.exec("ROLLBACK TO SAVEPOINT sp_student");

      if (student.status === "fulfilled") {
        await db.exec("SAVEPOINT sp_ref");
        try {
          reference = {
            status: "fulfilled",
            value: await runSql(db, ex.solution),
          };
        } catch (reason) {
          reference = { status: "rejected", reason };
        }
        await db.exec("ROLLBACK TO SAVEPOINT sp_ref");
      }
      await db.exec("ROLLBACK");
    } catch {
      await resetDatabase(db, ds);
    }

    if (student.status === "rejected") {
      return {
        correct: false,
        error: describeSqlError(student.reason, sql),
        setupMs,
        totalMs: Math.round(performance.now() - t0),
      };
    }
    if (reference.status === "rejected") {
      return {
        correct: false,
        error: describeSqlError(reference.reason, ex.solution),
        res: student.value,
        setupMs,
        totalMs: Math.round(performance.now() - t0),
      };
    }

    const cmp = compare(student.value, reference.value, ex);
    return {
      correct: cmp.ok,
      cmp,
      res: student.value,
      setupMs,
      totalMs: Math.round(performance.now() - t0),
    };
  }

  // DDL / DML exercises: compare full catalog + sequence + row-data diffs
  // against the initial dataset baseline, resetting cleanly between runs so
  // non-transactional sequence advancements stay completely isolated.
  // Run the reference solution first so the review checklist can still be
  // rendered when the submitted SQL is empty, disallowed, or fails to execute.
  const baseline = await snapshotDatabaseState(db, ex);

  let referenceDiff;
  try {
    await db.exec(ex.solution);
    const referenceAfter = await snapshotDatabaseState(db, ex);
    referenceDiff = diffDatabaseStates(baseline, referenceAfter);
  } catch (reason) {
    await resetDatabase(db, ds);
    return {
      correct: false,
      error: describeSqlError(reason, ex.solution),
      stateDiff: true,
      setupMs,
      totalMs: Math.round(performance.now() - t0),
    };
  }

  await resetDatabase(db, ds);

  if (validationError) {
    return {
      correct: false,
      error: validationError.message,
      expectedDiff: referenceDiff,
      stateDiff: true,
      setupMs,
      totalMs: Math.round(performance.now() - t0),
    };
  }

  let studentDiff;
  try {
    await db.exec(sql);
    const studentAfter = await snapshotDatabaseState(db, ex);
    studentDiff = diffDatabaseStates(baseline, studentAfter);
  } catch (reason) {
    await resetDatabase(db, ds);
    return {
      correct: false,
      error: describeSqlError(reason, sql),
      expectedDiff: referenceDiff,
      stateDiff: true,
      setupMs,
      totalMs: Math.round(performance.now() - t0),
    };
  }

  await resetDatabase(db, ds);

  const cmp = compare(studentDiff, referenceDiff, {
    orderMatters: false,
    compareColumnNames: true,
    columnOrderMatters: true,
  });
  return {
    correct: cmp.ok,
    cmp,
    res: studentDiff,
    expectedDiff: referenceDiff,
    stateDiff: true,
    setupMs,
    totalMs: Math.round(performance.now() - t0),
  };
}

async function gradeSql(ex, sql) {
  const ds = ex?.datasetId ? S.datasets[ex.datasetId] : null;
  if (ex?.datasetId && !ds)
    return { correct: false, error: "The selected SQL dataset is unavailable." };
  const startedAt = performance.now();
  return withFreshDb(ds, (db) =>
    gradeSqlOnDatabase(
      ex,
      sql,
      db,
      ds,
      startedAt,
      Math.round(performance.now() - startedAt),
    ),
  );
}

// Exam SQL grading groups questions by dataset. PGlite is a single worker and
// each question previously re-imported the complete dataset twice (student
// query + reference query). A single seed per dataset plus isolated rollback
// transactions preserves clean-state grading while avoiding repeated imports.
async function gradeSqlBatch(items, onProgress = () => {}) {
  const grades = new Map();
  const groups = new Map();

  for (const item of items) {
    const { ex } = item;
    const key = keyOf(ex);
    const sql = typeof item.answer === "string" ? item.answer : "";
    // Keep empty and disallowed submissions in the batch. The shared grader
    // can still build their expected DDL/DML checklist from the reference SQL.
    const ds = ex?.datasetId ? S.datasets[ex.datasetId] : null;
    if (ex?.datasetId && !ds) {
      grades.set(key, {
        correct: false,
        error: "The selected SQL dataset is unavailable.",
      });
      continue;
    }
    const groupKey = databaseToken(ds);
    if (!groups.has(groupKey)) groups.set(groupKey, { ds, items: [] });
    groups.get(groupKey).items.push({ ex, sql, key });
  }

  let completed = 0;
  const total = [...groups.values()].reduce(
    (sum, group) => sum + group.items.length,
    0,
  );
  for (const { ds, items: groupItems } of groups.values()) {
    try {
      const startedAt = performance.now();
      onProgress({ phase: "prepare", dataset: ds, completed, total });
      await withFreshDb(ds, async (db) => {
        const setupMs = Math.round(performance.now() - startedAt);
        for (const item of groupItems) {
          onProgress({ phase: "check", exercise: item.ex, completed, total });
          try {
            grades.set(
              item.key,
              await gradeSqlOnDatabase(
                item.ex,
                item.sql,
                db,
                ds,
                startedAt,
                setupMs,
              ),
            );
          } catch (error) {
            grades.set(item.key, {
              correct: false,
              error: `SQL grading failed: ${error?.message || String(error)}`,
            });
          }
          completed++;
        }
      });
    } catch (error) {
      for (const item of groupItems) {
        if (grades.has(item.key)) continue;
        grades.set(item.key, {
          correct: false,
          error: `SQL dataset setup failed: ${error?.message || String(error)}`,
        });
        completed++;
      }
    }
  }
  return grades;
}
// ---------- rendering helpers ----------
function table(r, max = 200) {
  if (!r.fields.length) return h("small", {}, "Statement ran; no result set.");
  const fmt = (v) =>
    v === null
      ? "NULL"
      : v instanceof Date
        ? v.toISOString()
        : typeof v === "object"
          ? JSON.stringify(v)
          : String(v);
  return h(
    "div",
    { class: "tw" },
    h(
      "table",
      {},
      h(
        "tr",
        {},
        r.fields.map((f) => h("th", {}, f.name)),
      ),
      r.rows.slice(0, max).map((row) =>
        h(
          "tr",
          {},
          row.map((v) => h("td", { class: v === null ? "meta" : "" }, fmt(v))),
        ),
      ),
    ),
    h(
      "small",
      {},
      `${r.rows.length} row(s)` +
        (r.rows.length > max ? ` (first ${max} shown)` : ""),
    ),
  );
}
function diffView(c) {
  if (c.ok) return "";
  return h(
    "div",
    {},
    h("p", { class: "bad" }, c.reason),
    c.missing && c.missing.length
      ? h(
          "details",
          { open: true },
          h(
            "summary",
            {},
            `Expected but not in your result (${c.missing.length}${c.missing.length >= 20 ? "+" : ""})`,
          ),
          h("pre", {}, c.missing.join("\n")),
        )
      : "",
    c.extra && c.extra.length
      ? h(
          "details",
          { open: true },
          h(
            "summary",
            {},
            `In your result but not expected (${c.extra.length}${c.extra.length >= 20 ? "+" : ""})`,
          ),
          h("pre", {}, c.extra.join("\n")),
        )
      : "",
  );
}

function databaseChangeSummary(diff) {
  const rows = Array.isArray(diff?.rows) ? diff.rows : [];
  const tables = new Map();
  const otherObjects = new Map();
  const actionLabels = {
    ADDED: "Added",
    CHANGED: "Updated",
    REMOVED: "Removed",
    DATA: "Data change",
  };
  const actionRank = { ADDED: 0, CHANGED: 1, REMOVED: 2 };

  const ensureTable = (name) => {
    const tableName = String(name || "(unknown table)");
    if (!tables.has(tableName)) {
      tables.set(tableName, {
        name: tableName,
        tableChange: null,
        columns: [],
        constraints: [],
        dataCount: 0,
      });
    }
    return tables.get(tableName);
  };

  const splitTransition = (value) => {
    const text = String(value || "");
    const marker = " -> ";
    const index = text.indexOf(marker);
    return index < 0
      ? { before: "", after: text }
      : {
          before: text.slice(0, index).trim(),
          after: text.slice(index + marker.length).trim(),
        };
  };

  const parseColumnState = (value) => {
    const parts = String(value || "")
      .split(" | ")
      .map((part) => part.trim())
      .filter(Boolean);
    return {
      type: parts.shift() || "(type unavailable)",
      properties: parts.filter((part) => part.toUpperCase() !== "NULL"),
    };
  };

  const parseConstraintKey = (object, details) => {
    const payload = String(object).slice("constraint:".length);
    const keyParts = payload.split(":");
    const knownConstraintTypes = new Set(["p", "f", "u", "c", "x", "t"]);
    let tableName = "(unknown table)";
    let constraintName = "";

    if (keyParts.length >= 3 && knownConstraintTypes.has(keyParts[1])) {
      tableName = keyParts[0] || tableName;
    } else {
      const separator = payload.lastIndexOf(".");
      if (separator > 0) {
        tableName = payload.slice(0, separator);
        constraintName = payload.slice(separator + 1);
      } else {
        tableName = payload || tableName;
      }
    }

    let detailText = String(details || "").trim();
    if (constraintName) {
      const prefix = `${constraintName}:`;
      if (detailText.startsWith(prefix))
        detailText = detailText.slice(prefix.length).trim();
    } else {
      const namedDefinition = detailText.match(/^([^:]+):\s*(.+)$/);
      if (namedDefinition && /^(PRIMARY KEY|FOREIGN KEY|UNIQUE|CHECK|EXCLUDE)\b/i.test(namedDefinition[2])) {
        constraintName = namedDefinition[1].trim();
        detailText = namedDefinition[2].trim();
      }
    }

    return { tableName, constraintName, detailText };
  };

  const parseConstraintDefinition = (value) => {
    let definition = String(value || "").trim();
    const notValid = /\[NOT VALID\]|\bNOT VALID\s*$/i.test(definition);
    definition = definition
      .replace(/\s*\[NOT VALID\]\s*$/i, "")
      .replace(/\s+NOT VALID\s*$/i, "")
      .trim();
    return { definition, notValid };
  };

  const constraintKind = (definition) => {
    const text = String(definition || "").trim().toUpperCase();
    if (text.startsWith("PRIMARY KEY")) return "Primary key";
    if (text.startsWith("FOREIGN KEY")) return "Foreign key";
    if (text.startsWith("UNIQUE")) return "Unique";
    if (text.startsWith("CHECK")) return "Check";
    if (text.startsWith("EXCLUDE")) return "Exclusion";
    return "Constraint";
  };

  const explainConstraint = (definition) => {
    const text = String(definition || "").trim();
    if (/^PRIMARY KEY\b/i.test(text))
      return "Identifies each row; key values must be unique and non-null.";
    if (/^FOREIGN KEY\b/i.test(text)) {
      const reference = text.match(/REFERENCES\s+([^\s(]+)\s*\(([^)]+)\)/i);
      const source = text.match(/^FOREIGN KEY\s*\(([^)]+)\)/i);
      if (reference) {
        const sourceColumns = source ? source[1].trim() : "This column";
        return `Requires ${sourceColumns} to match a row in ${reference[1]} (${reference[2].trim()}).`;
      }
      return "Links values in this table to matching rows in another table.";
    }
    if (/^UNIQUE\b/i.test(text)) {
      const columns = text.match(/^UNIQUE\s*\(([^)]+)\)/i);
      return columns
        ? `Prevents duplicate combinations of ${columns[1].trim()}.`
        : "Prevents duplicate values.";
    }
    if (/^CHECK\b/i.test(text)) {
      const condition = text.match(/^CHECK\s*\((.*)\)$/i);
      return condition
        ? `Each row must satisfy: ${condition[1].trim()}.`
        : "Restricts rows to values that satisfy this condition.";
    }
    if (/^EXCLUDE\b/i.test(text))
      return "Prevents rows that conflict under this exclusion rule.";
    return "A database rule that limits which values or rows are allowed.";
  };

  const addOtherObject = (kind, name, change, details) => {
    const mergeKey = kind === "viewdef" ? `view:${name}` : `${kind}:${name}`;
    if (!otherObjects.has(mergeKey)) {
      otherObjects.set(mergeKey, {
        kind: kind === "viewdef" ? "view" : kind,
        name,
        change,
        details: "",
        definition: "",
      });
    }
    const item = otherObjects.get(mergeKey);
    if (kind === "viewdef") item.definition = details;
    else if (details) item.details = details;
    // A view and its definition are both ADDED/REMOVED in a new/dropped view.
    // Keep one card and let the view's table-level action take precedence.
    if (actionRank[change] < actionRank[item.change]) item.change = change;
  };

  for (const row of rows) {
    const [change, rawObject, rawDetails] = row || [];
    const object = String(rawObject || "");
    const details = String(rawDetails || "");

    if (object.startsWith("row:")) {
      const remainder = object.slice(4);
      const rowKey = remainder.match(/^(.*)#\d+:/);
      const tableName = rowKey ? rowKey[1] : remainder;
      ensureTable(tableName).dataCount++;
      continue;
    }

    const separator = object.indexOf(":");
    const kind = separator < 0 ? "" : object.slice(0, separator);
    const name = separator < 0 ? object : object.slice(separator + 1);

    if (kind === "table") {
      const table = ensureTable(name);
      table.tableChange = change;
    } else if (kind === "column") {
      const dot = name.indexOf(".");
      const tableName = dot < 0 ? "(unknown table)" : name.slice(0, dot);
      const columnName = dot < 0 ? name : name.slice(dot + 1);
      const transition = splitTransition(details);
      const currentValue = change === "REMOVED" ? transition.before || details : transition.after;
      const beforeValue = change === "CHANGED" ? transition.before : "";
      ensureTable(tableName).columns.push({
        change,
        name: columnName,
        current: parseColumnState(currentValue),
        before: beforeValue ? parseColumnState(beforeValue) : null,
      });
    } else if (kind === "constraint") {
      const parsedKey = parseConstraintKey(object, details);
      const transition = splitTransition(parsedKey.detailText);
      const stripNamePrefix = (value) => {
        const text = String(value || "").trim();
        if (!parsedKey.constraintName) return text;
        const prefix = `${parsedKey.constraintName}:`;
        return text.startsWith(prefix) ? text.slice(prefix.length).trim() : text;
      };
      const currentRaw = change === "REMOVED"
        ? stripNamePrefix(transition.before || parsedKey.detailText)
        : stripNamePrefix(transition.after);
      const current = parseConstraintDefinition(currentRaw);
      const before = change === "CHANGED" && transition.before
        ? parseConstraintDefinition(stripNamePrefix(transition.before))
        : null;
      ensureTable(parsedKey.tableName).constraints.push({
        change,
        name: parsedKey.constraintName,
        kind: constraintKind(current.definition),
        definition: current.definition,
        explanation: explainConstraint(current.definition),
        notValid: current.notValid,
        before,
      });
    } else if (["view", "viewdef", "sequence"].includes(kind)) {
      addOtherObject(kind, name, change, details);
    }
  }

  const sortedTables = [...tables.values()].sort((a, b) => {
    const aChange = a.tableChange || (a.columns.length || a.constraints.length ? "CHANGED" : "DATA");
    const bChange = b.tableChange || (b.columns.length || b.constraints.length ? "CHANGED" : "DATA");
    return (actionRank[aChange] ?? 3) - (actionRank[bChange] ?? 3) || a.name.localeCompare(b.name);
  });

  const changedColumnCount = sortedTables.reduce((count, table) => count + table.columns.length, 0);
  const changedConstraintCount = sortedTables.reduce((count, table) => count + table.constraints.length, 0);
  const dataDifferenceCount = sortedTables.reduce((count, table) => count + (table.tableChange === "REMOVED" ? 0 : table.dataCount), 0);
  const changedTableCount = sortedTables.filter((table) => table.tableChange || table.columns.length || table.constraints.length || table.dataCount).length;
  const otherList = [...otherObjects.values()].sort((a, b) => a.name.localeCompare(b.name));
  const totalChanges = changedTableCount + otherList.length;

  const actionBadge = (change) =>
    h("span", { class: `sql-change-action is-${String(change || "CHANGED").toLowerCase()}` }, actionLabels[change] || "Updated");

  const explainColumnProperty = (property) => {
    const text = String(property || "").trim();
    if (/^NOT NULL$/i.test(text)) return "A value is required.";
    if (/^DEFAULT\b/i.test(text)) return "Used when an INSERT omits this column.";
    if (/^GENERATED .* AS IDENTITY$/i.test(text)) return "The database generates this value.";
    if (/^GENERATED ALWAYS AS \(/i.test(text)) return "Calculated from the specified expression.";
    return "";
  };

  const renderColumn = (column) => {
    const properties = column.current.properties || [];
    return h(
      "li",
      { class: `sql-change-column is-${String(column.change).toLowerCase()}` },
      h(
        "div",
        { class: "sql-change-column-heading" },
        h("code", {}, column.name),
        actionBadge(column.change),
      ),
      h(
        "div",
        { class: "sql-change-column-meta" },
        h("code", { class: "sql-change-data-type" }, column.current.type),
        ...properties.map((property) =>
          h(
            "span",
            { class: "sql-change-property-group" },
            h("span", { class: "sql-change-property" }, property),
            explainColumnProperty(property)
              ? h("small", { class: "sql-change-property-help" }, explainColumnProperty(property))
              : "",
          ),
        ),
      ),
      column.before
        ? h(
            "small",
            { class: "sql-change-before" },
            `Before: ${column.before.type}${column.before.properties.length ? ` · ${column.before.properties.join(" · ")}` : ""}`,
          )
        : "",
    );
  };

  const renderConstraint = (constraint) =>
    h(
      "li",
      { class: `sql-change-constraint is-${String(constraint.change).toLowerCase()}` },
      h(
        "div",
        { class: "sql-change-constraint-heading" },
        h(
          "span",
          { class: "sql-change-constraint-title" },
          h("span", { class: "sql-change-constraint-kind" }, constraint.kind),
          constraint.name ? h("code", {}, constraint.name) : "",
        ),
        actionBadge(constraint.change),
      ),
      h("code", { class: "sql-change-constraint-definition" }, constraint.definition || "Constraint definition unavailable"),
      h("small", { class: "sql-change-explanation" }, constraint.explanation),
      constraint.before
        ? h(
            "small",
            { class: "sql-change-before" },
            `Before: ${constraint.before.definition}`,
          )
        : "",
      constraint.notValid
        ? h(
            "span",
            { class: "sql-change-not-valid" },
            "NOT VALID · Existing rows have not been checked",
          )
        : "",
    );

  const tableCards = sortedTables.map((table) => {
    const action = table.tableChange || (table.columns.length || table.constraints.length ? "CHANGED" : "DATA");
    const isRemovedTable = table.tableChange === "REMOVED";
    const sections = [];

    if (table.columns.length) {
      sections.push(
        h(
          "section",
          { class: "sql-change-table-section" },
          h(
            "h4",
            {},
            "Columns",
            h("span", { class: "sql-change-section-count" }, String(table.columns.length)),
          ),
          h("ul", { class: "sql-change-columns" }, ...table.columns.map(renderColumn)),
        ),
      );
    }

    if (table.constraints.length) {
      sections.push(
        h(
          "section",
          { class: "sql-change-table-section" },
          h(
            "h4",
            {},
            "Constraints",
            h("span", { class: "sql-change-section-count" }, String(table.constraints.length)),
          ),
          h("ul", { class: "sql-change-constraints" }, ...table.constraints.map(renderConstraint)),
        ),
      );
    }

    if (table.dataCount && !isRemovedTable) {
      sections.push(
        h(
          "div",
          { class: "sql-change-data-summary" },
          h("span", { class: "sql-change-data-icon", "aria-hidden": "true" }, "▤"),
          h(
            "span",
            {},
            h("strong", {}, "Table data changed"),
            h("small", {}, `${table.dataCount} row-level difference${table.dataCount === 1 ? "" : "s"}; individual records are not shown.`),
          ),
        ),
      );
    }

    if (!sections.length && table.tableChange) {
      sections.push(
        h("p", { class: "sql-change-table-empty-detail" },
          table.tableChange === "ADDED"
            ? "The table was created; no separate column or constraint details were recorded."
            : table.tableChange === "REMOVED"
              ? "The table and its contents were removed."
              : "The table definition changed; no column-level details were recorded.",
        ),
      );
    }

    return h(
      "article",
      { class: `sql-change-table-card is-${String(action).toLowerCase()}` },
      h(
        "header",
        { class: "sql-change-table-header" },
        h(
          "div",
          { class: "sql-change-table-title" },
          h("span", { class: "sql-change-table-icon", "aria-hidden": "true" }, isRemovedTable ? "−" : table.tableChange === "ADDED" ? "+" : "▦"),
          h("h3", {}, table.name),
        ),
        actionBadge(action),
      ),
      sections.length
        ? h("div", { class: "sql-change-table-body" }, ...sections)
        : "",
    );
  });

  const otherCards = otherList.map((item) => {
    const label = item.kind === "view" ? "View" : item.kind === "sequence" ? "Sequence" : "Database object";
    const transition = splitTransition(item.definition || item.details);
    const newDefinition = item.change === "REMOVED" ? transition.before : transition.after;
    return h(
      "article",
      { class: `sql-change-other-card is-${String(item.change).toLowerCase()}` },
      h(
        "div",
        { class: "sql-change-other-heading" },
        h("span", { class: "sql-change-other-kind" }, label),
        h("strong", {}, item.name),
        actionBadge(item.change),
      ),
      newDefinition
        ? h("pre", { class: "sql-change-other-definition" }, newDefinition)
        : item.details
          ? h("small", {}, item.details)
          : "",
      item.change === "CHANGED" && transition.before
        ? h("small", { class: "sql-change-before" }, `Before: ${transition.before}`)
        : "",
    );
  });

  if (!rows.length) {
    return h(
      "div",
      { class: "sql-change-summary", "aria-label": "Database changes" },
      h(
        "div",
        { class: "sql-change-empty" },
        h("span", { class: "sql-change-empty-icon", "aria-hidden": "true" }, "✓"),
        h(
          "span",
          { class: "sql-change-empty-copy" },
          h("strong", {}, "No database changes detected"),
          h("small", {}, "The database state is unchanged."),
        ),
      ),
    );
  }

  const stats = [
    changedTableCount ? `${changedTableCount} table${changedTableCount === 1 ? "" : "s"}` : "",
    changedColumnCount ? `${changedColumnCount} column${changedColumnCount === 1 ? "" : "s"}` : "",
    changedConstraintCount ? `${changedConstraintCount} constraint${changedConstraintCount === 1 ? "" : "s"}` : "",
    dataDifferenceCount ? `${dataDifferenceCount} data difference${dataDifferenceCount === 1 ? "" : "s"}` : "",
    otherList.length ? `${otherList.length} other object${otherList.length === 1 ? "" : "s"}` : "",
  ].filter(Boolean);

  return h(
    "div",
    { class: "sql-change-summary", "aria-label": "Database changes" },
    h(
      "div",
      { class: "sql-change-overview" },
      h("span", { class: "sql-change-overview-icon", "aria-hidden": "true" }, "✓"),
      h(
        "div",
        { class: "sql-change-overview-copy" },
        h("strong", {}, "Database changes"),
        h("small", {}, stats.join(" · ") || "Schema changes detected"),
      ),
    ),
    tableCards.length
      ? h(
          "section",
          { class: "sql-change-table-list" },
          h("h3", { class: "sql-change-main-heading" }, "Tables"),
          ...tableCards,
        )
      : "",
    otherCards.length
      ? h(
          "section",
          { class: "sql-change-other-list" },
          h("h3", { class: "sql-change-main-heading" }, "Other database objects"),
          ...otherCards,
        )
      : "",
  );
}

function stateDiffChecklist(studentDiff, expectedDiff) {
  const expectedRows = Array.isArray(expectedDiff?.rows)
    ? expectedDiff.rows
    : [];
  const studentRows = Array.isArray(studentDiff?.rows) ? studentDiff.rows : [];
  const describeObject = (row) => {
    const [change, object] = row;
    const action =
      change === "ADDED"
        ? "Create"
        : change === "REMOVED"
          ? "Remove"
          : "Modify";
    const separator = String(object).indexOf(":");
    const kind = separator < 0 ? "" : object.slice(0, separator);
    const name = separator < 0 ? object : object.slice(separator + 1);
    const labels = {
      table: "table",
      view: "view",
      column: "column",
      constraint: "constraint",
      sequence: "sequence",
      viewdef: "view definition",
    };
    return `${action} ${labels[kind] || "database object"} “${name}”`;
  };
  const objectRows = (rows) =>
    rows.filter((row) => !String(row[1] || "").startsWith("row:"));
  const byObject = (rows) => new Map(rows.map((row) => [row[1], row]));
  const expectedObjects = byObject(objectRows(expectedRows));
  const studentObjects = byObject(objectRows(studentRows));
  const items = [];
  const objectNames = new Set([
    ...expectedObjects.keys(),
    ...studentObjects.keys(),
  ]);
  for (const object of [...objectNames].sort()) {
    const expected = expectedObjects.get(object);
    const actual = studentObjects.get(object);
    if (expected) {
      const matched =
        Boolean(actual) &&
        expected[0] === actual[0] &&
        expected[2] === actual[2];
      items.push({ correct: matched, label: describeObject(expected) });
    } else if (actual) {
      items.push({
        correct: false,
        label: `Unexpected change: ${describeObject(actual).toLowerCase()}`,
      });
    }
  }

  // Compare data internally but report one result per table. This avoids
  // exposing or grading individual records as separate checklist items.
  const groupDataRows = (rows) => {
    const groups = new Map();
    for (const row of rows) {
      const object = String(row[1] || "");
      if (!object.startsWith("row:")) continue;
      const remainder = object.slice(4);
      const rowKey = remainder.match(/^(.*)#\d+:/);
      const tableName = rowKey ? rowKey[1] : remainder;
      if (!groups.has(tableName)) groups.set(tableName, []);
      groups.get(tableName).push(JSON.stringify([row[0], row[2]]));
    }
    for (const values of groups.values()) values.sort();
    return groups;
  };
  const expectedData = groupDataRows(expectedRows);
  const studentData = groupDataRows(studentRows);
  const dataTables = new Set([...expectedData.keys(), ...studentData.keys()]);
  for (const tableName of [...dataTables].sort()) {
    const expected = expectedData.get(tableName) || [];
    const actual = studentData.get(tableName) || [];
    const matched = JSON.stringify(expected) === JSON.stringify(actual);
    items.push({
      correct: matched && expected.length > 0,
      label: expected.length
        ? `Data changes in table “${tableName}”`
        : `Unexpected data changes in table “${tableName}”`,
    });
  }

  if (!items.length)
    items.push({
      correct: false,
      label: "No expected database changes were produced",
    });

  return h(
    "section",
    { class: "sql-state-review", "aria-label": "Database change review" },
    h("strong", { class: "sql-state-review-heading" }, "Database-change checklist"),
    h(
      "small",
      { class: "sql-state-review-note" },
      "Data changes are grouped by table rather than checked row by row.",
    ),
    h(
      "div",
      { class: "table-scroll" },
      h(
        "table",
        { class: "sql-state-review-table" },
        h(
          "thead",
          {},
          h(
            "tr",
            {},
            h("th", { scope: "col" }, "Status"),
            h("th", { scope: "col" }, "Expected change"),
          ),
        ),
        h(
          "tbody",
          {},
          ...items.map((item) =>
            h(
              "tr",
              { class: item.correct ? "is-correct" : "is-incorrect" },
              h(
                "td",
                {
                  class: `sql-state-review-status ${item.correct ? "is-correct" : "is-incorrect"}`,
                },
                h(
                  "span",
                  { "aria-label": item.correct ? "Correct" : "Not correct" },
                  item.correct ? "\u2714" : "\u2718",
                ),
              ),
              h("td", {}, item.label),
            ),
          ),
        ),
      ),
    ),
  );
}

const formatSQL = (sql) => {
  const keywords = new Set([
    "SELECT",
    "FROM",
    "JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "FULL JOIN",
    "INNER JOIN",
    "CROSS JOIN",
    "OUTER JOIN",
    "ON",
    "WHERE",
    "GROUP BY",
    "ORDER BY",
    "HAVING",
    "LIMIT",
    "OFFSET",
    "FETCH",
    "UNION",
    "UNION ALL",
    "INTERSECT",
    "EXCEPT",
    "WITH",
    "INSERT INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE FROM",
    "USING",
    "RETURNING",
    "QUALIFY",
    "CREATE TABLE",
    "CREATE VIEW",
    "ALTER TABLE",
    "DROP TABLE",
    "TRUNCATE TABLE",
    "ADD COLUMN",
    "DROP COLUMN",
    "ALTER COLUMN",
    "ADD CONSTRAINT",
    "DROP CONSTRAINT",
    "RENAME TO",
    "RENAME COLUMN",
    "RENAME CONSTRAINT",
    "VALIDATE CONSTRAINT",
  ]);

  const logical = new Set(["AND", "OR"]);

  // Normalize whitespace without modifying quoted strings.
  const tokens =
    sql.match(
      /'(?:''|[^'])*'|"(?:[^"]|"")*"|`(?:``|[^`])*`|\[(?:[^\]])*\]|--[^\n]*|\/\*[\s\S]*?\*\/|[(),;]|[^\s(),;]+/g,
    ) || [];

  let result = "";
  let depth = 0;
  let indent = 0;
  let previous = "";
  let inCase = 0;

  const add = (text) => {
    result += text;
  };

  const newline = (level = depth) => {
    result = result.trimEnd() + "\n" + "    ".repeat(Math.max(0, level));
  };

  const isWord = (token) => /^[a-z_][\w$]*$/i.test(token);

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const upper = token.toUpperCase();
    const next = tokens[i + 1] || "";
    const nextUpper = next.toUpperCase();

    // Comments
    if (token.startsWith("--") || token.startsWith("/*")) {
      add(" " + token);
      continue;
    }

    // Parentheses
    if (token === "(") {
      add("(");
      depth++;
      previous = token;
      continue;
    }

    if (token === ")") {
      depth = Math.max(0, depth - 1);
      add(")");
      previous = token;
      continue;
    }

    // Commas
    if (token === ",") {
      add(",");
      newline(depth);
      previous = token;
      continue;
    }

    // Semicolons
    if (token === ";") {
      add(";");
      newline(0);
      previous = token;
      continue;
    }

    // CASE expressions
    if (upper === "CASE") {
      inCase++;
    }

    if (upper === "END") {
      inCase = Math.max(0, inCase - 1);
    }

    // Multi-word SQL clauses
    const twoWords = `${upper} ${nextUpper}`;
    const threeWords = `${twoWords} ${(tokens[i + 2] || "").toUpperCase()}`;

    let clause = null;
    let consumed = 0;

    if (keywords.has(threeWords)) {
      clause = threeWords;
      consumed = 2;
    } else if (keywords.has(twoWords)) {
      clause = twoWords;
      consumed = 1;
    } else if (keywords.has(upper)) {
      clause = upper;
    }

    // Only format structural clauses at top level.
    // This prevents EXTRACT(... FROM ...) and nested subqueries
    // from being mistaken for outer SQL clauses.
    if (clause && depth === 0) {
      newline(0);
      add(clause);
      i += consumed;
      add(" ");
      previous = clause;
      continue;
    }

    // AND / OR inside WHERE, HAVING, JOIN conditions, etc.
    if (logical.has(upper) && depth === 0 && !inCase) {
      newline(1);
      add(upper + " ");
      previous = upper;
      continue;
    }

    // Normal tokens
    if (
      result &&
      !result.endsWith(" ") &&
      !result.endsWith("\n") &&
      ![".", "::"].includes(token) &&
      previous !== "("
    ) {
      add(" ");
    }

    add(token);
    previous = token;
  }

  return result.replace(/\n{3,}/g, "\n\n").trim();
};

// Canvas-only: formats a whole ```sql block. formatSQL() alone would glue
// comments to the following code, so comment-only lines stay on their own
// line and trailing "-- ..." comments are moved below their statement.
const formatCanvasSQL = (block) => {
  const out = [];
  let chunk = [],
    trailing = [];
  const flush = () => {
    if (chunk.length) out.push(formatSQL(chunk.join("\n")));
    trailing.forEach((c) => out.push(c));
    chunk = [];
    trailing = [];
  };
  const commentStart = (line) => {
    let quote = "";
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) {
        if (c === quote) quote = "";
      } else if (c === "'" || c === '"' || c === "`") quote = c;
      else if (c === "-" && line[i + 1] === "-") return i;
    }
    return -1;
  };
  for (const line of block.replace(/\r/g, "").split("\n")) {
    const t = line.trim();
    if (!t) {
      flush();
      continue;
    }
    if (t.startsWith("--")) {
      flush();
      out.push(t);
      continue;
    }
    const at = commentStart(line);
    if (at > 0) {
      chunk.push(line.slice(0, at));
      trailing.push(line.slice(at).trim());
    } else chunk.push(line);
    if (chunk.length && chunk[chunk.length - 1].trimEnd().endsWith(";"))
      flush();
  }
  flush();
  return out.join("\n");
};

// Syntax colouring for fenced code blocks in the markdown pages (Canvas and
// Summaries). One small tokenizer, configured per language in CODE_LANGS.
// Output is <span class="tok-\u2026"> markup; colours are injected once (light+dark).
