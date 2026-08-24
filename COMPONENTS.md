# Remotion 项目架构文档（模块索引）

> 本文件是项目的"地图"和**架构决策记录**。AI 或新人先读这里了解全貌，再进具体模块。
> 约定：**新增积木/新项目必须更新本表**，否则视为未完成。

---

## 一、架构定位（为什么这样设计）

- **未来主要产出**：新的短视频/作品/系列（复用已有效果，攒新片）。
- **核心资产是"积木"（效果组件）**，**不是"视频"**。
- 三大原则：
  1. **项目与积木彻底分离**：`projects/` 放项目，`components/` 放公共积木库。
  2. **新积木先进项目**：新效果第一次出现，放项目内部（`projects/<P>/components/`），**不**急着进公共库。
  3. **晋升机制**：当第二个项目也需要同一个积木时，才把它"晋升"到 `components/`。公共库里的东西 = **经过实际项目验证、有复用价值**的积木。

> 决策记录（2026-08-21）：用户确认"效果积木化"架构，并补充核心规则——
> **公共积木 ≠ 所有积木**：只服务一个项目的积木 → 项目内部；经多项目验证、可复用的积木 → 公共库。

---

## 二、目录结构（当前实际，2026-08-23）

```
src/
├── Root.tsx                    # 唯一注册入口（配置数组统一注册，不写业务）
├── index.ts                    # 入口文件（registerRoot）
├── index.css                   # 全局样式
├── images.d.ts                 # 静态图片资源类型声明
├── MyComposition.tsx           # 旧平铺死代码（用户要求保留：勿删、勿引用；Composition id 由 Root 承接）
├── TianYiGuiRen.tsx            # 旧平铺死代码（同上；新实现走 videos/tianyi-guiren/）
├── TianYiGuiRenAlt.tsx         # 旧平铺死代码（同上）
├── TwelveEarthlyBranches.tsx   # 旧平铺死代码（同上；新实现走 projects/YiXueTutorial/twelve-branches/）
│
├── components/                 # ★ 公共积木库（多项目验证后晋升，双维度分类）
│   ├── Animation_Library.md    # ★ 积木调用手册（速查表，见 §四.4；新增积木必须更新）
│   ├── text/                   #   载体维度：文字效果
│   │   ├── CountdownTimer/     #     倒数计时（RVE 收编）
│   │   ├── MatrixRain/         #     矩阵雨（RVE 收编）
│   │   └── Subtitle/           #     字幕
│   ├── shape/                  #   载体维度：图形效果
│   │   ├── AreaChart/          #     面积图（RVE 收编）
│   │   ├── BarChart/           #     柱状图（RVE 收编）
│   │   ├── BranchNode/         #     地支节点（五行色圆 + 汉字）
│   │   ├── DonutChart/         #     环形图（RVE 收编）
│   │   └── NotificationPop/    #     通知弹窗（RVE 收编）
│   ├── BranchNode.tsx          #   re-export 兼容层（→ shape/BranchNode）
│   ├── Subtitle.tsx            #   re-export 兼容层（→ text/Subtitle）
│   ├── image/ media/ animation/ layout/   # 预留类别（暂无积木，按需添加）
│   └── …                       # 新类别按需添加（禁止 utility 类"垃圾桶"）
│       └── <EffectName>/       # 每个积木固定四件套（见 §四）
│
├── projects/                   # ★ 项目（完整作品/系列，项目与积木彻底分离）
│   ├── abc/                    #   测试项目（验证 Composition 删除行为）
│   │   ├── index.ts            #     项目出口
│   │   └── Abc.tsx
│   ├── YiXueTutorial/          #   易学教程系列（现有 4 个视频的归属，见 §六）
│   ├── TianSheRi/              #   天赦日科普视频（TianSheRi / TianSheRi-Vertical）
│   │   ├── index.ts            #     系列出口（wuxing + twelve-branches；palm-branches 暂未加入）
│   │   ├── README.md
│   │   ├── wuxing/             #     五行生克
│   │   ├── twelve-branches/    #     十二地支
│   │   ├── palm-branches/      #     十二地支掌（照片底 + 关系连线；含 audio/、subtitles/）
│   │   └── twelve-branches-palm/  # （空目录，待用）
│   └── …
│
├── config/                     # 全局配置（render.ts 渲染三开关 / subtitles.ts 字幕）
├── types/                      # 全局类型（render.ts / assets.ts）
├── theme/                      # 设计令牌（colors/typography/layouts）——零件层
├── lib/                        # 工具（time/circle/srt/useAssetState）——零件层
├── animations/                 # 纯函数动画（flash）——零件层
├── data/                       # 共享静态数据（branches/stems/palm-positions/palm-relations）——零件层
├── preview/                    # 开发用陈列页（Showcase 积木陈列 + RveTemplates 模板预览）
├── scenes/                     # （空目录，待用）
└── videos/                     # ★ 过渡态：尚未迁移到 projects/ 的视频
    ├── tianyi-guiren/          #   天乙贵人（打磨中，暂不迁移，见 §六待办）
    └── _archive/               #   归档示例（不参与规范）

scripts/                        # 离线工具脚本（配音静音分析/字幕导出/渲染等，不进 src/）
```

**关系图：**

```
                 ┌───────────────┐
                 │  公共积木库    │
                 │  components/  │
                 └───────┬───────┘
                         │（晋升）
              ┌──────────┼──────────┐
              ↓          ↓          ↓
          Project A   Project B   Project C
              │          │          │
              ↓          ↓          ↓
          专属积木     专属积木     专属积木（晋升后离开）
```

---

## 三、晋升机制（核心规则）

### 3.1 流程

```
新效果出现（项目中）
    │
    ▼
第一步：放项目内部  projects/<P>/components/<Name>/
    │
    ▼
第二个项目也需要？
    ├─ 否 → 留在项目内部（专属积木，随项目走）
    └─ 是 → 晋升：移动到 components/<category>/<Name>/
```

### 3.2 晋升时的必做清单

1. **移动目录**：`projects/<P>/components/<Name>/` → `components/<category>/<Name>/`
2. **改引用**：所有使用方（含原项目）改为从公共库 import
3. **补文档**：确认 README + `.types.ts` 完整（公共库质量标准更高）
4. **加入 Showcase**：公共积木必须在陈列页有预览格
5. **更新本文件**总表（来源项目、功能、被谁用）
6. **更新 `components/Animation_Library.md`** 调用手册（新增/修改该积木条目）

### 3.3 判断"是否需要晋升"的判据

> **是否有第二个真实项目需要它？** 是 → 晋升；只是"可能以后用得上" → 留在项目内。
> 公共库永远只放**已被验证**的积木，不允许"预存"。

### 3.4 分类规则（components/ 下按类别分目录）

**两个维度，各管各的（避免分类维度混淆导致的重复）：**

- **载体维度**（内容是什么）：`text/`（文字）、`shape/`（图形）、`image/`（图片）、`media/`（视频/音频，低频）。
- **行为维度**（对内容做了什么）：`animation/`（包裹任意 `children` 的通用动效：FadeIn/ScaleIn/Flash…）、`layout/`（结构/布局）。
- **禁止 `utility/` 类"垃圾桶"类别**：纯函数/工具一律进 `lib/` 零件层；积木必须是"有效果的组件"。
- **维度判据**：如果一个积木"有两个合理位置"，说明分类维度混了——回头重新定义它，而不是随便挑一个放。
- **原子化**：`animation/` 的动效是原子（接受 `children`，不绑定载体）；载体类积木用原子组合实现，不重复造同效积木（如 `<FadeIn><Text/></FadeIn>` 即文字渐显，不再单独建 `TextReveal`）。
- 新类别按需添加，类别下再放积木目录（四件套）。
- **禁止**把积木直接平铺在 `components/` 根（根目录现有 Subtitle.tsx/BranchNode.tsx 仅是 re-export 兼容层，新积木必须进分类目录）。

---

## 四、公共积木规范（components/）

### 4.0 AI 可执行规则

- 每个公共积木必须拥有稳定 ID，登记在 `components/Animation_Library.md`；路径和分类变化不改变 ID。
- 生命周期统一使用 `experimental`、`stable`、`deprecated`、`archived`。
- Codex 默认只选择 `stable`；`experimental` 需说明，`deprecated`/`archived` 默认不调用。
- 新增前必须搜索现有积木；可组合实现的效果不得重复创建。
- 优先扩展已有积木的通用 Props；只有职责变化或 API 明显复杂化时才新建。

### 4.1 四件套

| 文件 | 职责 |
|---|---|
| `<EffectName>.tsx` | 效果本体（只实现这一个效果） |
| `<EffectName>.types.ts` | props 接口定义（**积木的"调用说明书"**） |
| `index.ts` | 统一出口：`export { X } from "./X"; export type { XProps } from "./X.types";` |
| `README.md` | 一句话功能 + props 表 + 用法示例 + 依赖 + 来源项目 |

### 4.2 调用约束（可调用性的前提）

1. 积木只接受**通用参数**：`startFrame / duration / 内容 / 样式`，**不感知具体项目的全局状态**。
2. 依赖单向：积木 → `theme/`、`lib/`、`animations/`；**禁止**积木 → `projects/`。
3. 播放窗口统一用 `from`+`durationInFrames`（内部 `useCurrentFrame()` 取相对帧），由外层 `<Sequence>` 控制。
4. 视觉一律走 `theme/`（配色/字体/布局），禁止硬编码色值。
5. **原子化**：动效积木（`animation/` 类）接受 `children`，不绑定载体；载体类积木优先用原子动效组合，避免同效多份拷贝。

### 4.3 项目专属积木（未晋升）可简化

项目内的积木可暂时省略 README/Showcase（跟随项目，文档要求放宽），但**调用约束仍适用**，确保将来晋升时平滑。

### 4.4 积木调用手册（Animation_Library.md）

- **位置**：`components/Animation_Library.md`，是公共积木的**注册表 + 调用速查表**（ID/状态 → 效果 → 积木 → 用法）。
- **用途**：AI/人在决定"当前画面需要什么效果、有没有现成积木、怎么调用"时，**第一站查它**。
- **铁律**：**每个新积木加入公共库时，必须同步更新本手册**（否则视为未完成）；修改 props 也要同步。

### 4.5 归档规则

- `videos/_archive/` 和标记为 `archived` 的积木只保留历史参考，不参与新功能候选，不主动修改。
- 归档优先采用可恢复的移动或状态标记，不因“暂时不用”直接删除。

---

## 五、项目规范（projects/）

### 5.1 什么是一个"项目"

- **一个完整作品/系列** = 一个项目文件夹（如 `YiXueTutorial` 易学教程系列）。
- **不是每个视频镜头都建文件夹**：同一系列的多支视频共用一个项目目录。

### 5.2 项目内部组织（固定基础结构）

```
projects/<ProjectName>/
├── index.ts            # 统一出口：导出该项目所有视频组件 + duration
├── README.md           # 项目说明 + 视频列表 + 预览方式
├── audio/              # 项目专属音频（可为空，用 .gitkeep 保留）
├── subtitles/          # 项目专属字幕（可为空，用 .gitkeep 保留）
├── assets/             # 项目专属图片、字体等素材（可为空）
├── components/         # 项目专属积木（未晋升，可为空）
└── <VideoName>/        # 一支视频 = 组装脚本（薄）
    ├── <VideoName>.tsx
    ├── config.ts       # 本视频时序（配音对齐点）
    └── data.ts         # 本视频内容数据
```

### 5.3 项目间隔离

- **禁止横向依赖**：`projects/A` 不得 import `projects/B` 的东西。
- 项目只能从公共库（`components/`）、零件层（`theme/lib/animations/data/`）取能力。
- 想用另一个项目的积木 → 先走晋升流程，再双方共用公共库。

### 5.4 项目素材迁移规则

项目专属素材默认归项目管理：

```text
src/projects/<ProjectName>/
├── audio/
├── subtitles/
└── assets/
```

公共或大型素材集中放在：

```text
public/shared/
├── fonts/
├── logos/
└── backgrounds/
```

当项目创建初期素材暂存在 `public/` 时，按以下流程迁移：

1. 复制项目专属素材到对应项目目录。
2. 修改代码和配置，改用项目内副本。
3. 检查项目不再依赖原 `public/` 路径。
4. 原始文件暂时保留，不自动删除或移动。
5. 在项目 README 记录原始位置、当前使用位置和清理状态。
6. 只有用户明确要求时，才清理原始文件。

项目 README 使用以下记录格式：

```md
## 素材迁移记录

- 原始位置：public/xxx.mp3
- 当前使用：audio/xxx.mp3
- 原文件：暂时保留，待人工清理
```

---

## 六、现有代码归属（迁移进度）

### 已完成（2026-08-21）

| 现有内容 | 去向 | 状态 |
|---|---|---|
| `videos/wuxing` | `projects/YiXueTutorial/wuxing/` | ✅ 已迁移，import 路径已修正 |
| `videos/twelve-branches` | `projects/YiXueTutorial/twelve-branches/` | ✅ 已迁移，import 路径已修正 |
| `components/Subtitle`（平铺版） | `components/text/Subtitle/` 四件套 | ✅ 已升级；根目录留 re-export 兼容层 |
| `components/BranchNode`（平铺版） | `components/shape/BranchNode/` 四件套 | ✅ 已升级；根目录留 re-export 兼容层 |
| Showcase 陈列 | 已含 Subtitle + BranchNode（plain/avatar）展位 | ✅ |
| `projects/YiXueTutorial/` 项目壳 | index.ts + README | ✅ |
| Root.tsx 引用 | wuxing/twelve-branches 走新路径，tianyi-guiren 保持 `videos/` | ✅ Composition id 全部不变 |
| `projects/TianSheRi/` | 天赦日 65 秒科普项目，横竖屏共用业务逻辑 | ✅ 已注册静态 Composition |

### 外部模板收编（2026-08-21）

用户下载 RVE 免费模板（reactvideoeditor.com）到 `remotion-templates-main/templates/`，按"外部模板收编"特例直接晋升公共库（来源标注在各积木 README）。已收编 6 个：

| 原模板 | 收编为 | 分类 | 说明 |
|---|---|---|---|
| `area-chart.tsx` | `components/shape/AreaChart/` | shape/ | y 轴自动适配；id 防冲突 |
| `chart-animation.tsx` | `components/shape/BarChart/` | shape/ | y 轴自动适配；id 防冲突 |
| `donut-chart.tsx` | `components/shape/DonutChart/` | shape/ | 中心数字参数化 |
| `countdown-timer.tsx` | `components/text/CountdownTimer/` | text/ | 文案/时长/渐变参数化 |
| `matrix-rain.tsx` | `components/text/MatrixRain/` | text/ | 字符/颜色/背景参数化 |
| `notification-pop.tsx` | `components/shape/NotificationPop/` | shape/ | 数据/角标参数化 |

配套变更：

- `theme/colors.ts` 新增 `CHART_COLORS` 通用图表色板（供图表/通知类积木默认配色）。
- Showcase 新增 5~⑩ 六个展位。
- 收编后已删除 `remotion-templates-main/templates/` 下对应 6 个原模板文件，并从 `src/preview/RveTemplates.tsx` 移除对应注册。
- 收编特例说明：RVE 模板为免费开放资源、无外部资源依赖、结构符合 Remotion 规范，用户拍板直接入库；文档标注来源。

### 天乙贵人画面打磨（2026-08-21，同日后续）

| 变更 | 说明 | 状态 |
|---|---|---|
| `data/stems.ts` 新建 | 十天干共享数据层（甲乙丙丁戊己庚辛壬癸 + 五行归属），与 branches.ts 同模式，供天乙贵人及未来干支视频共用 | ✅ |
| Alt 版口诀节点闪示 | `TianYiGuiRenAlt`：5 句口诀每句念到（`RULES[].start`）时，面板两侧闪示该句对应两个地支节点——金色 `flash3` 闪3下 + 放大（头像 100px、地支字 31px），参考 TianYiGuiRen 的闪示方式，鼠无头像自动色圆兜底 | ✅ |
| Alt 版十天干罗盘 | 中心圆环（同 12 地支圆环布局、**地支不显示**）：8 天干按罗盘方位布点（甲乙东/丙丁南/庚辛西/壬癸北，位于地支之间）+ 戊己居中；两个时间窗口 0.2s→113帧、55s→78s；卡片放大 1.6 倍（96px/字53px） | ✅ |
| 传统五色全局切换 | `theme/colors.ts`：`WUXING_COLORS` 改传统五色 青`#00A050`/赤`#D62828`/黄`#D4A017`/白`#FFFFFF`/玄黑`#1A1A1A`；新增 `wuxingTextColor`（色圆上文字：金/土→深字）与 `wuxingOnLight`（浅底五行色文字）解决可读性；BranchNode / Wuxing / TwelveEarthlyBranches / TianYiGuiRenAlt 同步适配（金=白圆加深描边防隐形） | ✅ |

> 说明：十天干罗盘暂为视频内联实现（未晋升公共库）；`data/stems.ts` 已是共享零件层。天乙贵人画面仍在打磨，暂不迁移 `projects/YiXueTutorial/`。

### 目录架构更新（2026-08-23）

| 变更 | 说明 | 状态 |
|---|---|---|
| `projects/YiXueTutorial/palm-branches/` | 十二地支掌（照片底 + 关系连线；含 audio/、subtitles/ 分离）落地项目内 | ✅ 已在项目内（暂未加入系列 index.ts 出口，定稿后补） |
| `src/config/`、`src/types/` | 全局配置（render.ts 渲染三开关、subtitles.ts 字幕）与全局类型（render.ts、assets.ts）目录 | ✅ 已纳入架构图 |
| `src/scenes/`、`projects/YiXueTutorial/twelve-branches-palm/` | 空目录 | ⏸ 待用 |
| `scripts/` | 离线工具脚本（配音静音分析/字幕导出/渲染等，不进 src/） | ✅ 已纳入架构图 |

### 待办（用户未触发）

- `videos/tianyi-guiren` → `projects/YiXueTutorial/tianyi-guiren/`：**天乙贵人画面仍在打磨中，暂不迁移**（等定稿后一次搬到位）。
- `src/` 根目录 4 个旧平铺死代码文件：**用户要求保留**，暂不删除。
- 主组件内联的闪烁/箭头/渐显：按晋升机制，等第二个真实项目触发再提炼。

---

## 七、预览方式

### 7.0 Studio UI 管理限制

Remotion Studio 的删除、重命名、复制和拖入文件夹操作通过 AST codemod 修改源码。需要支持这些 UI 操作的 Composition，必须在 `Root.tsx` 中直接注册为静态 `<Composition id="..." />`，并作为根 JSX 的直接子节点；放在 `VIDEO_DEFS.map()`、`ARCHIVE_DEFS.map()` 或其他动态注册数组中的 Composition 无法被官方 codemod 定位。

### 7.1 横竖屏与时序规则

- 横屏和竖屏必须共用同一个视频组件、数据和动画逻辑；差异只进入项目 `config.ts` 的 `landscape` / `portrait` 布局表。
- 共享地支坐标使用归一化 `0～1` 值，节点通过掌图区域换算到像素，不使用屏幕绝对坐标。
- 音画对齐以同项目 `.srt` 和音频静音边界为依据；字幕时间变化时同步更新 `NODE_STARTS`、关系起点和段落边界。
- `includeAudio` 和 `includeSubtitles` 控制预览画面；`exportSubtitleFile` 只控制 SRT 导出，不改变画面。
- Inspector 中确认的图片 Offset/Scale 必须转换为布局参数后，将 Inspector 临时变换归零。
- 地支逐点校准使用独立校准页 `public/palm-calibrator.html`（端口由静态服务器提供），校准结果写回 `src/data/palm-positions.ts`。

| 目标 | 方法 |
|---|---|
| 逐帧预览任意视频 | `npx remotion studio` → 左侧选 Composition |
| 预览公共积木 | Studio → 选 `Showcase`（陈列页，每格一个积木） |
| 快速检查某帧 | `npx remotion still <id> out/x.png --frame=N` |
| 出成片 | `npx remotion render <id> out/xxx.mp4` |

## 八、音画对齐工作流

1. 项目专属配音放 `projects/<名>/audio/`；公共或大型配音放 `public/shared/`。
2. `scripts/` 下用 ffmpeg silencedetect 测静音边界。
3. 把对齐点（秒）写入 `projects/<名>/<视频>/config.ts`，用 `sec()` 换算帧。
4. **禁止在组件里硬编码帧号**。

## 九、资源组织

```
public/                      # Remotion 运行时静态资源（staticFile 引用）
└── shared/                  # 多项目共用或大型资源
    ├── fonts/
    ├── logos/
    └── backgrounds/

src/projects/<ProjectName>/  # 项目私有资源与代码
├── audio/
├── subtitles/
└── assets/
```

## 十、新增积木/项目的验收标准

- [ ] 项目：`projects/<名>/` 含 index.ts + README，系列内多视频共用一个目录
- [ ] 新积木：**先放项目内**，只有第二个真实项目需要才晋升
- [ ] 公共积木：四件套完整 + 已加入 Showcase + 已更新本文件总表 + **已更新 Animation_Library.md**
- [ ] 依赖单向：积木 → 零件层；项目 → 公共库+零件层；禁止项目间横向依赖
- [ ] 每个公共积木有稳定 ID 和生命周期状态；归档内容默认不参与开发
- [ ] 已检索现有积木，确认没有可组合或可扩展的实现
- [ ] 视觉走 theme/，不硬编码色值；帧号走 config.ts，不硬编码
