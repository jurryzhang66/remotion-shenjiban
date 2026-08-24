import React from "react";
import { Solid, staticFile, CanvasImage } from "remotion";
import { Video } from "@remotion/media";

export const NewComposition: React.FC = () => {
  return (
    <>
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{
          position: "absolute",
          translate: "232.8px -579.5px",
          scale: 1.024,
        }}
      />
      <Solid
        width={1920}
        height={1080}
        color="gray"
        style={{
          position: "absolute",
        }}
      />
      <CanvasImage
        src={staticFile("12支地掌(2)-封面.jpg")}
        style={{
          position: "absolute",
          width: 1440,
          height: 2560,
        }}
      />
    </>
  );
};
