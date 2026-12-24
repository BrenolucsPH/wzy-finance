import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import ts from "typescript";

const folder = await mkdtemp(join(tmpdir(), "wzy-motion-"));
try {
  const source = await readFile(
    new URL("../lib/motion.ts", import.meta.url),
    "utf8",
  );
  const file = join(folder, "motion.mjs");
  await writeFile(
    file,
    ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
      },
    }).outputText,
  );
  const { countFrame, listChanges } = await import(pathToFileURL(file).href);

  for (const [from, to] of [
    [0, 123456789],
    [123456789, 0],
    [-5010, 9999],
    [7, 7],
  ]) {
    let last = from;
    for (let step = 0; step <= 60; step++) {
      const value = countFrame(from, to, step / 60);
      assert(
        Number.isInteger(value),
        "a contagem nunca mostra fração de centavo",
      );
      assert(
        to >= from
          ? value >= last && value <= to
          : value <= last && value >= to,
        "a contagem não volta nem passa do valor final",
      );
      last = value;
    }
    assert.equal(countFrame(from, to, 1), to);
    assert.equal(countFrame(from, to, 1.4), to);
    assert.equal(countFrame(from, to, -0.2), from);
  }
  console.log("PASS: animated amounts stay in whole cents and end exact");

  assert.deepEqual(listChanges(["a", "b"], ["n", "a", "b"]), {
    kept: ["a", "b"],
    added: ["n"],
  });
  assert.deepEqual(listChanges(["a", "b", "c"], ["a", "c"]), {
    kept: ["a", "c"],
    added: [],
  });
  assert.deepEqual(listChanges(["a"], ["x", "y"]), { kept: [], added: [] });
  assert.deepEqual(listChanges([], ["x"]), { kept: [], added: [] });
  console.log("PASS: list motion only follows records that stay on screen");
} finally {
  await rm(folder, { recursive: true, force: true });
}
