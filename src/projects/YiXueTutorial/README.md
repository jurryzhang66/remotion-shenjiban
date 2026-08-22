# YiXueTutorial（易学教程系列）

功能：系列化易学科普短视频（五行、十二地支、天乙贵人…），统一使用积木库效果与共享层视觉。

## 视频列表

| 视频 | 文件 | 预览 Composition | 说明 |
|---|---|---|---|
| 五行生克 | `wuxing/` | `MyComposition-Vertical` | 原 MyComposition，五段分镜，配音 wuxin.mp3 |
| 十二地支 | `twelve-branches/` | `TwelveBranches-Vertical` | SVG 圆环版，配音 十二地支.mp3 |
| 天乙贵人 ⏳ | `../videos/tianyi-guiren/` | `TianYiGuiRen-Vertical` | 尚未迁移（画面未定稿），暂留 videos/ |

## 预览

```bash
npx remotion studio
```
左侧选对应 Composition。逐帧预览、改 props 实时看效果。

## 结构

```
projects/YiXueTutorial/
├── index.ts                  # 项目出口
├── wuxing/                   # 五行生克（config 时序 / data 数据 / Wuxing 组装）
└── twelve-branches/          # 十二地支（config 时序 / data 数据 / 组装）
```

## 规范

- 视频 = 组装脚本，效果从公共积木库调用；项目专属效果放 `components/`（尚未晋升）。
- 时序一律写 `config.ts`（配音对齐点），禁止组件内硬编码帧号。
- 共享能力：`theme/`（视觉）、`lib/`（工具）、`animations/`（动画函数）、`data/`（地支表）。
