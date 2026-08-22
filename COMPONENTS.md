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

## 二、目标目录结构

```
src/
├── Root.tsx                    # 唯一注册入口（配置数组统一注册，不写业务）
│
├── components/                 # ★ 公共积木库（经过多项目验证的积木，按类别分组）
│   ├── Animation_Library.md    # ★ 积木调用手册（速查表，见 §四.4；新增积木必须更新）
│   ├── text/                   #   载体维度：文字效果
│   ├── shape/                  #   载体维度：图形效果
│   ├── image/                  #   载体维度：图片效果
│   ├── media/                  #   载体维度：视频/音频效果（低频）
│   ├── animation/              #   行为维度：包裹任意内容的通用动效（FadeIn/ScaleIn…）
│   ├── layout/                 #   行为维度：结构/布局（低频）
│   └── …                       #   新类别按需添加（禁止 utility 类"垃圾桶"）
│       └── <EffectName>/       # 每个积木固定四件套（见 §四）
│
├── projects/                   # ★ 项目（完整作品/系列，项目与积木彻底分离）
│   ├── ElectromagneticInduction/
│   │   ├── index.ts            # 项目出口：导出该项目所有 Composition 组件+时长
│   │   ├── ElectromagneticInduction.tsx
│   │   ├── components/         # ← 项目专属积木（尚未晋升）
│   │   │   └── CurrentFlow/
│   │   ├── assets/             # 项目私有资源
│   │   └── README.md
│   ├── YiXueTutorial/          # 易学教程系列（现有 3 个视频的归属，见 §六）
│   └── …
│
├── theme/                      # 设计令牌（colors/typography/layouts）——零件层
├── lib/                        # 工具（time/circle）——零件层
├── animations/                 # 纯函数动画（flash 等）——零件层
├── data/                       # 共享静态数据（地支表/天干表等）——零件层
├── preview/                    # 开发用陈列页（Showcase）
└── videos/                     # ★ 过渡态：现有视频尚未迁移前的临时位置
    └── _archive/               # 归档示例（不参与规范）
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

- **位置**：`components/Animation_Library.md`，是公共积木的**调用速查表**（效果 → 积木 → 用法）。
- **用途**：AI/人在决定"当前画面需要什么效果、有没有现成积木、怎么调用"时，**第一站查它**。
- **铁律**：**每个新积木加入公共库时，必须同步更新本手册**（否则视为未完成）；修改 props 也要同步。

---

## 五、项目规范（projects/）

### 5.1 什么是一个"项目"

- **一个完整作品/系列** = 一个项目文件夹（如 `YiXueTutorial` 易学教程系列）。
- **不是每个视频镜头都建文件夹**：同一系列的多支视频共用一个项目目录。

### 5.2 项目内部组织（自由，但遵循原则）

```
projects/<ProjectName>/
├── index.ts            # 统一出口：导出该项目所有视频组件 + duration
├── README.md           # 项目说明 + 视频列表 + 预览方式
├── components/         # 项目专属积木（未晋升）
├── assets/             # 项目私有资源（图片/音频/字体）
└── <VideoName>/        # 一支视频 = 组装脚本（薄）
    ├── <VideoName>.tsx
    ├── config.ts       # 本视频时序（配音对齐点）
    └── data.ts         # 本视频内容数据
```

### 5.3 项目间隔离

- **禁止横向依赖**：`projects/A` 不得 import `projects/B` 的东西。
- 项目只能从公共库（`components/`）、零件层（`theme/lib/animations/data/`）取能力。
- 想用另一个项目的积木 → 先走晋升流程，再双方共用公共库。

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

### 待办（用户未触发）

- `videos/tianyi-guiren` → `projects/YiXueTutorial/tianyi-guiren/`：**天乙贵人画面仍在打磨中，暂不迁移**（等定稿后一次搬到位）。
- `src/` 根目录 4 个旧平铺死代码文件：**用户要求保留**，暂不删除。
- 主组件内联的闪烁/箭头/渐显：按晋升机制，等第二个真实项目触发再提炼。

---

## 七、预览方式

| 目标 | 方法 |
|---|---|
| 逐帧预览任意视频 | `npx remotion studio` → 左侧选 Composition |
| 预览公共积木 | Studio → 选 `Showcase`（陈列页，每格一个积木） |
| 快速检查某帧 | `npx remotion still <id> out/x.png --frame=N` |
| 出成片 | `npx remotion render <id> out/xxx.mp4` |

## 八、音画对齐工作流

1. 配音放 `projects/<名>/assets/` 或 `public/audio/`。
2. `scripts/` 下用 ffmpeg silencedetect 测静音边界。
3. 把对齐点（秒）写入 `projects/<名>/<视频>/config.ts`，用 `sec()` 换算帧。
4. **禁止在组件里硬编码帧号**。

## 九、资源组织

```
public/                      # Remotion 运行时静态资源（staticFile 引用）
├── audio/                   # 配音/音效
├── images/                  # 全局共享图片
└── fonts/                   # 中文字体（跨平台渲染一致）

projects/<ProjectName>/assets/   # 项目私有资源（不入公共库）
```

## 十、新增积木/项目的验收标准

- [ ] 项目：`projects/<名>/` 含 index.ts + README，系列内多视频共用一个目录
- [ ] 新积木：**先放项目内**，只有第二个真实项目需要才晋升
- [ ] 公共积木：四件套完整 + 已加入 Showcase + 已更新本文件总表 + **已更新 Animation_Library.md**
- [ ] 依赖单向：积木 → 零件层；项目 → 公共库+零件层；禁止项目间横向依赖
- [ ] 视觉走 theme/，不硬编码色值；帧号走 config.ts，不硬编码
