# twelve-branches（十二地支）

功能：五段式科普动画——标题→节点逐个淡入→五行分组原地闪烁+属性注释→圆环自转+时辰标注→收尾定格。
配音 `public/十二地支.mp3`（32.7s）音画对齐，总时长 34s / 1020 帧。

## 预览
```bash
npx remotion studio
# 左侧选 TwelveBranches-Vertical / TwelveBranches-Vertical-NoSub
```

## 参数
| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| showSubtitle | boolean | false | 是否显示字幕（默认关，与纯画面交付习惯一致） |
| includeAudio | boolean | true | 是否内嵌配音 |

## 关键文件
- `config.ts` — 布局表 + 时序 + NODE_STARTS（节点逐个念到时刻）+ GROUP_STARTS（五行高亮时刻）
- `data.ts` — 五行分组 WUXING_GROUPS、字幕表 SUBTITLES
- `TwelveEarthlyBranches.tsx` — 主组件（含视频专属标注/五行注释子组件）

## 依赖
`components/BranchNode`、`components/Subtitle`、`animations/flash`、`theme/*`、`data/branches`、`lib/time`
