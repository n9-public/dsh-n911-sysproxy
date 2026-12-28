import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import semver from "semver";
import { Config, name, normalizeProxyUrl, policyEnv, proxyFor, readRoute } from "../../lib/index.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (relativePath) => JSON.parse(readFileSync(path.join(root, relativePath), "utf8"));

test("plugin exports the renamed identity and volatile switch schema", () => {
	assert.equal(name, "dsh-n911-sysproxy");
	assert.equal(Config.dict.enabled.meta.volatile, true);
	assert.equal(Config.dict.enabled.meta.default, true);
});

test("proxy URLs accept HTTP proxies and reject other schemes", () => {
	assert.equal(normalizeProxyUrl("127.0.0.1:7890"), "http://127.0.0.1:7890");
	assert.equal(normalizeProxyUrl("http://127.0.0.1:7890"), "http://127.0.0.1:7890");
	assert.equal(normalizeProxyUrl("https://proxy.example.test"), "https://proxy.example.test");
	assert.equal(normalizeProxyUrl("socks5://127.0.0.1:1080"), undefined);
	assert.equal(normalizeProxyUrl("  "), undefined);
	assert.equal(normalizeProxyUrl(undefined), undefined);
});

test("registry values map to a route and report unsupported entries", () => {
	const route = readRoute({
		ProxyEnable: "0x1",
		ProxyServer: "http=127.0.0.1:7890;https=127.0.0.1:7891;socks=127.0.0.1:1080",
		ProxyOverride: "<local>;*.internal.test;10.0.0.0/8",
	});
	assert.deepEqual(route.route, {
		httpProxy: "http://127.0.0.1:7890",
		httpsProxy: "http://127.0.0.1:7891",
		noProxy: "*.internal.test,10.0.0.0/8",
	});
	assert.deepEqual(route.rejected, ["socks=127.0.0.1:1080"]);
	assert.equal(route.key, JSON.stringify(route.route));
});

test("disabled, unreadable, empty, and PAC routes stay direct", () => {
	assert.equal(readRoute({ ProxyEnable: "0x0", ProxyServer: "127.0.0.1:7890" }).key, "disabled");
	assert.equal(readRoute(undefined).key, "unreadable");
	assert.equal(readRoute({ ProxyEnable: "1" }).key, "empty");
	const pac = readRoute({ ProxyEnable: "1", AutoConfigURL: "https://pac.example.test/proxy.pac" });
	assert.equal(pac.key, "pac:https://pac.example.test/proxy.pac");
	assert.equal(pac.route, undefined);
	assert.equal(readRoute({ ProxyEnable: "1", ProxyServer: "socks=127.0.0.1:1080" }).key, "unusable");
});

test("a single proxy address covers both HTTP and HTTPS", () => {
	const state = readRoute({ ProxyEnable: "1", ProxyServer: "127.0.0.1:7890" });
	assert.deepEqual(state.route, {
		httpProxy: "http://127.0.0.1:7890",
		httpsProxy: "http://127.0.0.1:7890",
		noProxy: "",
	});
	assert.deepEqual(state.rejected, []);
});

test("the route key changes when a proxy or bypass changes", () => {
	const first = readRoute({ ProxyEnable: "1", ProxyServer: "127.0.0.1:7890" });
	const same = readRoute({ ProxyEnable: "1", ProxyServer: "127.0.0.1:7890" });
	const changed = readRoute({
		ProxyEnable: "1",
		ProxyServer: "127.0.0.1:7890",
		ProxyOverride: "*.internal.test",
	});
	assert.equal(first.key, same.key);
	assert.notEqual(first.key, changed.key);
});

test("proxy selection honors scheme, loopback, domains, ports, and wildcard bypass", () => {
	const route = {
		httpProxy: "http://http.example.test:8080",
		httpsProxy: "https://https.example.test:8443",
		noProxy: "localhost,*.local.test,port.test:8443,127.0.0.1",
	};
	assert.equal(proxyFor(route, new URL("http://api.example.test")), route.httpProxy);
	assert.equal(proxyFor(route, new URL("https://api.example.test")), route.httpsProxy);
	assert.equal(proxyFor(route, new URL("https://localhost")), undefined);
	assert.equal(proxyFor(route, new URL("https://x.local.test")), undefined);
	assert.equal(proxyFor(route, new URL("https://port.test:8443")), undefined);
	assert.equal(proxyFor(route, new URL("https://port.test:9443")), route.httpsProxy);
	assert.equal(proxyFor(route, new URL("https://127.1.2.3")), undefined);
	assert.equal(proxyFor(route, new URL("https://[::1]")), undefined);
	assert.equal(proxyFor({ ...route, noProxy: "*" }, new URL("https://api.example.test")), undefined);
	assert.equal(proxyFor({ httpsProxy: route.httpsProxy }, new URL("http://api.example.test")), undefined);
});

test("environment policy is shaped as the host installer expects", () => {
	const policyMap = policyEnv({ httpProxy: "http://a.test:1", httpsProxy: "https://b.test:2", noProxy: "*.local.test" });
	assert.deepEqual(Array.from(policyMap.keys()), ["http_proxy", "https_proxy", "no_proxy"]);
	assert.equal(policyMap.get("http_proxy").value, "http://a.test:1");
	assert.equal(policyMap.get("https_proxy").value, "https://b.test:2");
	assert.equal(policyMap.get("no_proxy").value, "*.local.test");
	const directBypass = policyEnv({ httpProxy: "http://a.test:1", httpsProxy: "http://a.test:1", noProxy: "" });
	assert.deepEqual(Array.from(directBypass.keys()), ["http_proxy", "https_proxy"]);
});

test("manifest and bundle metadata name the new package and DSH range", () => {
	const manifest = readJson("package.json");
	assert.equal(manifest.name, "dsh-n911-sysproxy");
	assert.equal(manifest.version, "0.4.0.1");
	assert.equal(manifest.engines.dsh, ">=0.3.0-rc.2 <0.4.0-0 || >=0.4.0-rc.1");
	assert.equal(manifest.engines.node, ">=22");
	assert.equal(manifest.dsh.bundle.patch, "./cordis.patch.yml");
	assert.equal(manifest.dependencies["@deepseek-ai/schemastery"], "^3.20.0");
	assert.equal(manifest.repository.url, "git+https://github.com/n9-public/dsh-n911-sysproxy.git");
	assert.equal(manifest.publishConfig.registry, "https://registry.npmjs.org/");
	assert.equal(manifest.publishConfig.access, "public");

	for (const version of ["0.3.0-rc.2", "0.3.0", "0.3.99", "0.4.0-rc.1", "0.4.0", "0.4.1", "0.5.0", "1.0.0"]) {
		assert.equal(semver.satisfies(version, manifest.engines.dsh), true, `${version} should be compatible`);
	}
	for (const version of ["0.2.9", "0.3.0-rc.1", "0.4.0-alpha.1"]) {
		assert.equal(semver.satisfies(version, manifest.engines.dsh), false, `${version} should be incompatible`);
	}
	for (const version of ["0.4.0-rc.1", "0.4.1-rc.1", "0.5.0-rc.1", "1.0.0"]) {
		assert.equal(semver.satisfies(version, manifest.engines.dsh, { includePrerelease: true }), true, `${version} should be compatible with DSH prerelease matching`);
	}

	for (const file of manifest.files) {
		assert.equal(existsSync(path.join(root, file)), true, `${file} should exist`);
	}
	for (const exported of [".", "./cordis.patch.yml", "./package.json", "./locale/*.json"]) {
		assert.equal(typeof manifest.exports[exported], "string", `${exported} should be exported`);
	}
});

test("bundle patch and locale files point at the renamed plugin", () => {
	const patch = readFileSync(path.join(root, "cordis.patch.yml"), "utf8");
	assert.match(patch, /id: sysproxy/);
	assert.match(patch, /name: 'dsh-n911-sysproxy'/);
	for (const file of ["locale/en.json", "locale/zh.json"]) {
		const locale = readJson(file);
		assert.equal(locale.meta.title, "dsh-n911-sysproxy");
		assert.equal(typeof locale.meta.description, "string");
		assert.notEqual(locale.meta.description.length, 0);
	}
});
