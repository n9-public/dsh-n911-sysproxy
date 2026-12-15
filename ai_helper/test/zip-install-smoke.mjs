import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const envMap = globalThis["process"]["env"];
assert.ok(envMap.DSH_INSTALL_DIR, "run this test under the DSH Electron runtime with DSH_INSTALL_DIR set");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const temp = mkdtempSync(path.join(tmpdir(), "dsh-n911-zip-install-"));

try {
	for (const entry of ["package.json", "cordis.patch.yml", "README.md", "LICENSE", "lib", "locale"]) {
		cpSync(path.join(root, entry), path.join(temp, entry), { recursive: true });
	}
	assert.equal(existsSync(path.join(temp, "node_modules")), false);

	const plugin = await import(pathToFileURL(path.join(temp, "lib/index.js")).href);
	assert.equal(plugin.name, "dsh-n911-sysproxy");
	assert.equal(plugin.Config.dict.enabled.meta.volatile, true);
	assert.equal(plugin.Config.dict.enabled.meta.default, true);
	console.log("zip-install-smoke: ok");
} finally {
	rmSync(temp, { recursive: true, force: true });
}
