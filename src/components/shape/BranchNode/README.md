# BranchNode（地支/生肖圆环节点）

功能：SVG 五行色圆 + 发光环 + 白色描边 + 生肖头像/汉字。

- `variant="plain"`：汉字居中（十二地支视频用）
- `variant="avatar"`：生肖头像（圆形裁剪）+ 汉字偏下（天乙贵人视频用）

```tsx
import { BranchNode } from "../../components/shape/BranchNode";

<svg width={1080} height={1920}>
  <BranchNode
    branch={branch}          // 来自 data/branches 的 BranchInfo
    x={p.x} y={p.y}          // 圆环坐标（lib/circle 算）
    opacity={1}
    scale={1.1}
    glow={flash3(frame, start, 3) ? 1 : 0}
    nodeRadius={34}
    variant="avatar"
    avatarSize={44}
    clipId={`clip-${branch.name}`}   // 同帧内唯一
    glowColor={GOLD}                 // 天乙贵人用金色发光
  />
</svg>
```

props：见 `BranchNode.types.ts`（branch / x / y / opacity / scale / glow / nodeRadius / variant / avatarSize / clipId / glowColor）。

依赖：`theme/colors`（WUXING_COLORS/GOLD）、`theme/typography`、`data/branches`（生肖头像映射）。

验证项目：twelve-branches、tianyi-guiren（2 个项目 ✅ 已满足晋升）。
