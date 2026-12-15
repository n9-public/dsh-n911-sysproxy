# 源码 zip 本地安装缺少依赖修复

日期：2026-12-15  
环境：Windows、DSH `0.3.0-rc.2`

## 现象

另一台电脑下载 `dsh-n911-sysproxy-0.3.0.1` 源码 zip，解压后通过 DSH「添加插件」选择本地解压目录，安装过程成功，但启动时报告：

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@deepseek-ai/schemastery'
imported from C:\Users\v9User\Downloads\dsh-n911-sysproxy-0.3.0.1\lib\index.js
```

## 原因

- GitHub 源码 zip 不包含 `node_modules`。
- 通过本地目录安装时，DSH 将该目录以链接方式加入 profile；被链接的目录没有依赖，`pnpm` 也没有为它安装依赖。
- 插件原实现使用顶层静态导入 `@deepseek-ai/schemastery`，模块加载阶段立即失败。
- `undici` 只在宿主代理安装器不可用时才会作为回退加载，但同样可能因源码 zip 缺少本地依赖而失败。

## 修复

修改 `lib/index.js`：

- `@deepseek-ai/schemastery` 改为动态加载。
- 先尝试插件自身的依赖，找不到时从 DSH 安装目录解析。
- DSH 安装目录来源优先使用 `DSH_INSTALL_DIR`，再回退到 `process.argv[1]`。
- `undici` 回退使用相同的解析逻辑。
- 宿主 `@deepseek-ai/dsh-http-proxy` 仍保持优先，原有代理策略不变。

这样源码 zip 解压目录在没有任何 `node_modules` 的情况下也能在 DSH 0.3.0-rc.2 中加载。npm 包仍保留原有 `dependencies`，正常 npm 安装时会安装自己的依赖。

## 验证

- `npm test`：10 项通过。
- 在 DSH Electron 运行时下运行 `ai_helper/test/zip-install-smoke.mjs`：把插件复制到没有 `node_modules` 的临时目录后导入成功。
- 在隔离 DSH profile 中，把同样没有 `node_modules` 的目录通过本地链接安装，`--dump-config` 包含 `sysproxy` 行，`--help` 启动退出码为 0。
- 运行时冒烟测试仍成功解析宿主的 `@deepseek-ai/dsh-http-proxy` 并发布代理环境变量。

## 对现有下载包的处理

已经下载的旧 `v0.3.0.1` 源码包仍使用旧的静态导入实现。立即处理方式是在解压目录安装生产依赖后重启 DSH：

```powershell
cd C:\Users\v9User\Downloads\dsh-n911-sysproxy-0.3.0.1
npm install --omit=dev
```

长期处理方式是将本次修复提交到 `main` 后重新发布版本，另一台电脑重新下载新源码包安装。
