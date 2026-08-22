# wuxing（五行生克）

功能：五段式演示动画——标题→五行节点淡入→相生实线箭头→相克虚线箭头→收尾定格。
配音 `public/wuxin.mp3`（29.5s）音画对齐，总时长 30s / 900 帧。

## 预览
```bash
npx remotion studio
# 左侧选 MyComposition-Vertical 等（Composition id 沿用旧名）
```

## 参数
| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| showSubtitle | boolean | false | 是否显示字幕 |
| includeAudio | boolean | true | 是否内嵌配音 |

## 关键文件
- `config.ts` — 布局表 + 时序 + NODE_STARTS / SHENG_STARTS / KE_STARTS（配音实测对齐点）
- `data.ts` — 五行表 ELEMENTS、相生/相克关系与标签、字幕表
- `Wuxing.tsx` — 主组件（含视频专属 WuXingNode / Arrow 子组件）

## 依赖
`components/Subtitle`、`theme/*`、`lib/time`
