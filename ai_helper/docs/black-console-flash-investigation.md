# 点击「添加插件」闪烁黑色控制台窗口排查

日期：2026-12-15  
环境：Windows 11、DSH `0.3.0-rc.2`、全局 pnpm `12.6.0`

## 结论

黑色控制台窗口与 `dsh-n911-sysproxy` 插件本身无关。它是之前为修复 DSH 缺失 pnpm 运行时创建的 NTFS 目录联接引起的附带现象：DSH 打开「添加插件」对话框时会调用 `pluginManager.registries()`，宿主随后启动 pnpm 执行 `config get registry`，全局 pnpm 12 的 wrapper 又启动原生 `pnpm.exe`，而这个嵌套进程没有设置 `windowsHide`，Windows 因此短暂创建并销毁了一个黑色控制台窗口。

## 调用链

1. 客户端点击「添加插件」后打开安装对话框。
2. 客户端 `client/manager-store.ts` 在对话框打开时调用 `ctx.remote.pluginManager.registries()`，读取安装源列表。
3. 宿主 `@deepseek-ai/dsh-plugin-manager` 的 `registries()` 调用 `readProfileRegistry()`。
4. `readProfileRegistry()` 通过 `execa` 运行 package manager 的 `config get registry`。
5. 打包版 DSH 的 package manager 指向：

   ```text
   resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.mjs
   ```

6. 当时该路径是通过 NTFS 联接指向的全局 pnpm 12.6.0。其 `bin/pnpm.mjs` 会使用 `spawnSync` 启动原生 `pnpm.exe`，且没有 `windowsHide: true`。
7. DSH 的 Electron 宿主是 GUI 进程；子进程运行时间很短，Windows 为原生的控制台程序创建黑色窗口，命令结束后窗口立即关闭。

## 修复

已删除 NTFS 联接，在 DSH 原路径创建真实目录，并写入一个自定义 `bin/pnpm.mjs`：

- 通过 `%APPDATA%\npm\node_modules\pnpm\pnpm.exe` 调用本机全局 pnpm；
- 使用 `spawnSync(..., { windowsHide: true })`，隐藏嵌套的控制台窗口；
- 继承 stdio，保留 pnpm 输出供 DSH 捕获；
- 透传退出码。

## 验证

- `pnpm.mjs --version` 返回 `12.6.0`。
- `pnpm.mjs config get registry` 返回本机 npm registry。
- 该入口被 DSH 的 Electron 运行时执行时退出码为 0。
- 全局 pnpm 包本身未修改。

## 注意

该入口是本地运行时修复，不属于 `dsh-n911-sysproxy` 插件文件。DSH 升级、修复安装或清理 `resources/runtime` 后可能需要重建；长期方案是补齐官方 primary-runtime。若重建入口，不要再使用指向全局 pnpm 12 的目录联接，否则黑色窗口会再次出现。
