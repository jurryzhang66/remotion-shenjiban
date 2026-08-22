# Subtitle（口播字幕条）

功能：半透明白底、顶部居中、随字幕段淡入淡出的口播字幕条。

```tsx
import { Subtitle } from "../../components/text/Subtitle";

<Sequence from={sec(2)} durationInFrames={sec(3)}>
  <Subtitle
    text="水不润无根草，天不助无福人"
    opacity={interpolate(frame, [0, 10, 70, 80], [0, 1, 1, 0], { extrapolate: "clamp" })}
    fontSize={38}
    top={90}
  />
</Sequence>
```

props：见 `Subtitle.types.ts`（text / opacity / fontSize / top / maxWidthRatio / letterSpacing）。

依赖：`theme/colors`（TEXT_DARK）、`theme/typography`（FONT_FAMILY）。

验证项目：wuxing、twelve-branches、tianyi-guiren（3 个项目 ✅ 已满足晋升）。
