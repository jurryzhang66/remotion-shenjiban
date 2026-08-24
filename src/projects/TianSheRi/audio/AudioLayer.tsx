import React from "react";
import {Audio, staticFile} from "remotion";
export const AudioLayer: React.FC<{audioSrc?: string}> = ({audioSrc}) => audioSrc ? <Audio src={staticFile(audioSrc)} /> : null;
