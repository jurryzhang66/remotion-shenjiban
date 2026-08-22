# tianyi-guiren（天乙贵人）

功能：七段式科普动画——标题→机缘→口诀圆环→查法区分（牛羊放大）→属相参考→机遇积累→收尾定格。
配音 `public/guiren.mp3`（80.8s）音画对齐。

## 两个实现（对比候选，未定稿）
| 文件 | 风格 | 说明 |
|---|---|---|
| `TianYiGuiRen.tsx` | SVG 圆环 | 有虚线圆环+白描边，整体感强；地支字压在头像下半截 |
| `TianYiGuiRenAlt.tsx` | div+Img | 头像清晰、字在头像下方；圆环较淡 |

## 预览
```bash
npx remotion studio
# 左侧选 TianYiGuiRen-Vertical / TianYiGuiRen-Vertical-NoSub
```

## 参数
| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| showSubtitle | boolean | true | 是否显示字幕 |
| includeAudio | boolean | true | 是否内嵌配音（纯画面素材用 false） |

## 关键文件
- `config.ts` — 布局表 + 时序（配音对齐点，改节奏只动这里）
- `data.ts` — 口诀表 RULES、字幕表 SUBTITLES（改文案只动这里）
- `TianYiGuiRen.tsx` / `TianYiGuiRenAlt.tsx` — 主组件（渲染层）

## 依赖
`components/BranchNode`、`components/Subtitle`、`animations/flash`、`theme/*`、`data/branches`、`lib/time`
