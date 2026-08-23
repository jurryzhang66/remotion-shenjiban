# 积木注册表与调用索引（Animation Library）

> 本文件是公共积木库 `components/` 的第一检索入口。
> 它同时记录稳定 ID、类别、生命周期和调用入口；详细 props、示例、依赖仍以各积木目录下的 `README.md` 为准。

## 调用规则

- 默认优先使用 `stable`；使用 `experimental` 前必须向用户说明。
- `deprecated` 不用于新功能；`archived` 不参与候选检索，除非用户明确要求。
- 新建积木前必须先检索本表和当前项目；能通过组合已有积木实现的效果，不得重复创建。
- 路径可以变化，但 `ID` 是积木的稳定身份；重命名或移动时保留原 ID。

## 注册表

| ID | 名称 | 类别 | 状态 | 用途 | Props / 调用入口 | 来源 | 详细文档 |
|---|---|---|---|---|---|---|---|
| BRICK-TEXT-001 | Subtitle | text | stable | 口播字幕条，支持段落淡入淡出 | `SubtitleProps` | 公共库（多项目验证） | [`text/Subtitle/README.md`](./text/Subtitle/README.md) |
| BRICK-TEXT-002 | CountdownTimer | text | stable | 5→1→GO 数字倒计时 | `CountdownTimerProps` | RVE 模板收编 | [`text/CountdownTimer/README.md`](./text/CountdownTimer/README.md) |
| BRICK-TEXT-003 | MatrixRain | text | stable | 黑客帝国风格字符雨背景 | `MatrixRainProps` | RVE 模板收编 | [`text/MatrixRain/README.md`](./text/MatrixRain/README.md) |
| BRICK-SHAPE-001 | BranchNode | shape | stable | 五行色圆、发光环、生肖头像/汉字节点 | `BranchNodeProps` | 公共库（多项目验证） | [`shape/BranchNode/README.md`](./shape/BranchNode/README.md) |
| BRICK-SHAPE-002 | AreaChart | shape | stable | 折线与渐变面积图 | `AreaChartProps` | RVE 模板收编 | [`shape/AreaChart/README.md`](./shape/AreaChart/README.md) |
| BRICK-SHAPE-003 | BarChart | shape | stable | 逐柱生长的多色柱状图 | `BarChartProps` | RVE 模板收编 | [`shape/BarChart/README.md`](./shape/BarChart/README.md) |
| BRICK-SHAPE-004 | DonutChart | shape | stable | 分段展开的环形图与中心数字 | `DonutChartProps` | RVE 模板收编 | [`shape/DonutChart/README.md`](./shape/DonutChart/README.md) |
| BRICK-SHAPE-005 | NotificationPop | shape | stable | 右滑入通知卡片列表与角标 | `NotificationPopProps` | RVE 模板收编 | [`shape/NotificationPop/README.md`](./shape/NotificationPop/README.md) |

## 分类速查

### text/（文字）

| 积木 | 路径 | 功能 |
|---|---|---|
| Subtitle | `components/text/Subtitle` | 半透明白底、顶部居中、随字幕段淡入淡出的口播字幕条 |
| CountdownTimer | `components/text/CountdownTimer` | 数字倒计时（5→4→3→2→1→GO），最后一位渐变 |
| MatrixRain | `components/text/MatrixRain` | 黑客帝国风格字符雨背景，适配任意画布 |

### shape/（图形）

| 积木 | 路径 | 功能 |
|---|---|---|
| BranchNode | `components/shape/BranchNode` | SVG 五行色圆 + 发光环 + 白色描边 + 生肖头像/汉字，支持 plain/avatar 两种变体 |
| AreaChart | `components/shape/AreaChart` | 面积图：折线 + 渐变面积 + 网格轴，左→右展开 + 数据点弹出 |
| BarChart | `components/shape/BarChart` | 多色柱状图：柱子逐个生长 + 数值标签 |
| DonutChart | `components/shape/DonutChart` | 环形图：分段展开 + 中心数字滚动 + 图例渐显 |
| NotificationPop | `components/shape/NotificationPop` | 通知弹窗：卡片列表逐个右滑入 + 角标 |

### image/（图片）

（暂无）

### media/（视频/音频）

（暂无）

### animation/（通用动效）

（暂无）

### layout/（结构/布局）

（暂无）

## 状态定义

| 状态 | 含义 |
|---|---|
| `experimental` | 实验中，API 可能变化 |
| `stable` | 已经真实项目验证，可默认使用 |
| `deprecated` | 仍可运行，但不推荐新项目使用 |
| `archived` | 归档，不主动调用或修改 |
