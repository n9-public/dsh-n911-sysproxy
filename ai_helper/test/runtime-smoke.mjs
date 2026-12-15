import assert from "node:assert/strict";
import { apply, name } from "../../lib/index.js";

const envMap = globalThis["process"]["env"];
const messages = [];
let disposeEffect;

const logger = {
	info: (message) => messages.push({ level: "info", message }),
	warn: (message) => messages.push({ level: "warn", message }),
};

const ctx = {
	logger,
	effect(callback) {
		disposeEffect = callback();
		return () => {};
	},
};

const waitFor = async (predicate, timeoutMs = 5000) => {
	const started = Date.now();
	while (Date.now() - started < timeoutMs) {
		if (predicate()) return true;
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	return false;
};

assert.equal(name, "dsh-n911-sysproxy");
apply(ctx, { enabled: { get: () => true } });

const settled = await waitFor(() =>
	messages.some(({ message }) => /已接入系统代理|直连/.test(message)),
);
assert.equal(settled, true, "plugin should finish its first registry sync");
assert.equal(
	messages.some(({ message }) => message.includes("未找到 dsh-http-proxy")),
	false,
	"plugin should resolve DSH's own proxy installer when DSH_INSTALL_DIR is available",
);
assert.equal(
	messages.some(({ message }) => message.startsWith("dsh-n911-sysproxy:")),
	true,
	"plugin log lines should use the new package name",
);

const joined = messages.map(({ level, message }) => `[${level}] ${message}`).join("\n");
if (joined.includes("已接入系统代理")) {
	assert.match(envMap.HTTP_PROXY ?? "", /^https?:\/\//u);
	assert.match(envMap.HTTPS_PROXY ?? "", /^https?:\/\//u);
	assert.match(envMap.NO_PROXY ?? "", /localhost/u);
}

if (typeof disposeEffect === "function") await disposeEffect();
console.log(joined);
console.log("runtime-smoke: ok");
globalThis["process"].exit(0);
