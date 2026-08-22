/**
 * @module scripts/export-server
 * @description 导出设置面板 + 服务端（第 6 步，第一阶段开发用）。
 *
 * 架构定位：
 *   - 预览 → 内嵌 Remotion Studio（铁律 1：预览永远全开，看完整效果）
 *   - 导出 → POST /render 调 scripts/render-video.mjs，renderConfig 决定最终文件
 *
 * 用法:
 *   node scripts/export-server.mjs        # 启动，浏览器打开 http://localhost:3002
 *
 * 端点:
 *   GET  /            导出设置面板（HTML）
 *   GET  /api/config  面板初始数据（视频列表 / 预览地址）
 *   POST /render      导出：{ composition, renderConfig } → 渲染 MP4 + 可选 SRT
 *   GET  /api/assets/:id   素材清单 + 编辑状态（分轨显示/删除/隐藏）
 *   POST /api/assets/:id   保存素材状态 { state: { id: { visible?, removed? } } }
 *
 * @deps 无（Node 原生 http + 内嵌 HTML）
 */
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { get as httpGet } from "node:http";

const PORT = 3002;
const projectRoot = resolve(import.meta.dirname, "..");
const STUDIO_CANDIDATES = [5273, 3001, 3000];

/** 探测哪个端口上有 Remotion Studio 在跑（5273=启动Studio.bat / 3001=手动 npx） */
const probeStudio = () =>
  new Promise((done) => {
    let i = 0;
    const tryNext = () => {
      if (i >= STUDIO_CANDIDATES.length) return done(null);
      const port = STUDIO_CANDIDATES[i++];
      const req = httpGet(`http://localhost:${port}/`, { timeout: 1500 }, (res) => {
        req.destroy();
        done(`http://localhost:${port}`);
      });
      req.on("error", tryNext);
      req.on("timeout", () => {
        req.destroy();
        tryNext();
      });
    };
    tryNext();
  });
const STUDIO_URL = await probeStudio();

/** 视频列表（与 src/config/subtitles.ts / Root.tsx 对齐） */
const COMPOSITIONS = [
  { id: "MyComposition", label: "五行生克" },
  { id: "TwelveBranches", label: "十二地支" },
  { id: "TianYiGuiRen", label: "天乙贵人" },
  { id: "TianYiGuiRenAlt", label: "天乙贵人（简化版）" },
];

/** 面板 HTML（内嵌样式与脚本，零外部依赖） */
const PANEL_HTML = readFileSync(resolve(import.meta.dirname, "export-panel.html"), "utf8");

const readBody = (req) =>
  new Promise((resolveBody, rejectBody) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => resolveBody(body));
    req.on("error", rejectBody);
  });

const sendJson = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

/** 渲染一个视频（调 render-video.mjs），收集日志，返回结果 */
const runRender = (composition, renderConfig) =>
  new Promise((done) => {
    const renderScript = resolve(projectRoot, "scripts/render-video.mjs");
    const args = [
      "scripts/render-video.mjs",
      "--composition",
      composition,
      "--render-config",
      JSON.stringify(renderConfig),
    ];
    const child =
      process.platform === "win32"
        ? spawn("node", args, { cwd: projectRoot })
        : spawn("node", args, { cwd: projectRoot });

    const logs = [];
    const collect = (chunk) => {
      const text = chunk.toString("utf8").trim();
      if (text) logs.push(text);
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    child.on("close", (code) =>
      done({
        ok: code === 0,
        code,
        logs,
        mp4: resolve(projectRoot, "out", `${composition}.mp4`),
        srt: resolve(projectRoot, "out", `${composition}.srt`),
      }),
    );
  });

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    // 面板页面
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PANEL_HTML);
      return;
    }

    // 面板初始数据
    if (req.method === "GET" && url.pathname === "/api/config") {
      sendJson(res, 200, { compositions: COMPOSITIONS, studioUrl: STUDIO_URL });
      return;
    }

    // 素材清单 + 编辑状态（分轨显示 / 删除 / 隐藏）
    if (req.method === "GET" && url.pathname.startsWith("/api/assets/")) {
      const id = url.pathname.slice("/api/assets/".length);
      const manifestFile = resolve(projectRoot, "public", "render-state", `${id}-manifest.json`);
      if (!existsSync(manifestFile)) {
        sendJson(res, 404, { ok: false, error: `未找到素材清单: ${id}` });
        return;
      }
      let manifest;
      try {
        manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
      } catch {
        sendJson(res, 500, { ok: false, error: "素材清单解析失败" });
        return;
      }
      const stateFile = resolve(projectRoot, "public", "render-state", `${id}-state.json`);
      const state = existsSync(stateFile)
        ? JSON.parse(readFileSync(stateFile, "utf8"))
        : {};
      sendJson(res, 200, { ok: true, manifest, state });
      return;
    }

    // 保存素材状态（删除 / 隐藏）
    if (req.method === "POST" && url.pathname.startsWith("/api/assets/")) {
      const id = url.pathname.slice("/api/assets/".length);
      let payload;
      try {
        payload = JSON.parse(await readBody(req));
      } catch {
        sendJson(res, 400, { ok: false, error: "请求体必须是 JSON" });
        return;
      }
      const { state } = payload;
      if (!state || typeof state !== "object" || Array.isArray(state)) {
        sendJson(res, 400, { ok: false, error: "state 必须是对象" });
        return;
      }
      const dir = resolve(projectRoot, "public", "render-state");
      mkdirSync(dir, { recursive: true });
      writeFileSync(resolve(dir, `${id}-state.json`), JSON.stringify(state, null, 2), "utf8");
      sendJson(res, 200, { ok: true, message: "已保存素材状态", state });
      return;
    }

    // 触发导出
    if (req.method === "POST" && url.pathname === "/render") {
      let payload;
      try {
        payload = JSON.parse(await readBody(req));
      } catch {
        sendJson(res, 400, { ok: false, error: "请求体必须是 JSON" });
        return;
      }
      const { composition, renderConfig } = payload;
      const def = COMPOSITIONS.find((c) => c.id === composition);
      if (!def) {
        sendJson(res, 400, { ok: false, error: `未知视频: ${composition}` });
        return;
      }
      if (
        !renderConfig ||
        typeof renderConfig.includeAudio !== "boolean" ||
        typeof renderConfig.includeSubtitles !== "boolean" ||
        typeof renderConfig.exportSubtitleFile !== "boolean"
      ) {
        sendJson(res, 400, { ok: false, error: "renderConfig 三字段必须是 boolean" });
        return;
      }
      sendJson(res, 200, { ok: true, message: "已开始导出", job: { composition, renderConfig } });
      // 异步执行渲染（响应已发出，结果可查 out/ 目录）
      runRender(composition, renderConfig).then((result) => {
        console.log(`[export-server] 渲染完成 ${composition} code=${result.code}`);
        if (!result.ok) console.log(result.logs.join("\n"));
      });
      return;
    }

    sendJson(res, 404, { ok: false, error: "Not Found" });
  } catch (err) {
    sendJson(res, 500, { ok: false, error: String(err) });
  }
});

server.listen(PORT, () => {
  console.log(`[export-server] 导出面板: http://localhost:${PORT}`);
  console.log(`[export-server] 预览(Studio): ${STUDIO_URL ?? "未启动（面板仍可导出）"}`);
});
