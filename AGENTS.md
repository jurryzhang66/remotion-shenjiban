# Codex 工作规则

本项目是 Remotion 积木资产库。开始任务前先阅读 `COMPONENTS.md`，涉及公共积木时再阅读 `src/components/Animation_Library.md` 及目标积木 README。

## 积木选择

1. 新增效果前，先检索公共库和当前项目已有组件。
2. 能通过组合现有积木实现的效果，不得新建重复积木。
3. 优先扩展已有积木的通用 Props；只有核心职责改变或 API 明显复杂化时才新建积木。
4. 公共库默认只选择 `stable`；`experimental` 需要向用户说明，`deprecated` 和 `archived` 默认禁止使用。
5. 新效果第一次只服务一个项目时，放在 `projects/<Project>/components/`；第二个真实项目需要时才晋升公共库。

## 依赖边界

允许方向：`projects → components → (theme | lib | animations | data)`。

- 禁止 `components → projects`、`components → videos`。
- 禁止 `lib → components`、`animations → components`、`theme → components`、`data → components`。
- 禁止项目之间横向 import。
- `animations/` 只放纯函数，不放 JSX 或 React Component。
- `data/` 只放领域数据，不放坐标、颜色等视觉逻辑。
- `videos/_archive/` 默认不参与开发、不作为新功能候选，除非用户明确要求。

## 修改与验收

- 不得修改已有 Composition ID，除非用户明确要求。
- 需要通过 Remotion Studio UI 删除、重命名或复制的 Composition，必须在 `Root.tsx` 中直接写成静态 `<Composition id="..." />`；不得放进数组 `.map()` 或其他动态生成函数。动态注册的 Composition 只能通过代码修改。
- 修改 `stable` 积木 Props、导出或路径时，检查所有调用方并保留兼容层或说明迁移方式。
- 横屏与竖屏优先共用同一个组件和数据，只通过 `LAYOUT.landscape` / `LAYOUT.portrait` 调整布局；不要复制两份业务逻辑。
- 音画对齐以项目 SRT 和实际音频静音边界为准，时间点统一写入项目 `config.ts`，禁止在组件 JSX 中硬编码帧号。
- Remotion Studio Inspector 中的图片变换确认后，必须固化到布局配置，并将 Inspector 的临时 Offset/Scale 恢复为默认值，避免重复叠加。
- 需要逐点校准的交互，使用独立校准页面或校准 Composition；Studio Inspector 不作为 SVG 子节点编辑器。
- 公共积木必须具备 `.tsx`、`.types.ts`、`index.ts`、`README.md` 四件套。
- 新增或修改公共积木时，同步更新 `COMPONENTS.md` 和 `src/components/Animation_Library.md` 的注册表。
- 完成代码修改后运行 `npm run lint`；若环境限制导致无法运行，必须说明原因。
- 未经用户允许，不做大规模目录重构或删除归档内容。
