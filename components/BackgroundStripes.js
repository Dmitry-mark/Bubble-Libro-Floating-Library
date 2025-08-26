import React from "react";
import { Dimensions } from "react-native";
import Svg, { Line, Defs, ClipPath, Polygon, G } from "react-native-svg";

export default function BackgroundStripes({ color = "rgba(255,255,255,0.12)" }) {
  const { width, height } = Dimensions.get("window");
  const stripeSpacing = 22;       // расстояние между линиями
  const stripeAngle = 30;         // угол наклона самих линий
  const stripeHeight = height / 3; // высота области (верхняя треть)

  const lines = [];
  for (let i = -height; i < width * 2; i += stripeSpacing) {
    lines.push(
      <Line
        key={i}
        x1={i}
        y1={0}
        x2={i - stripeHeight * Math.tan((stripeAngle * Math.PI) / 180)}
        y2={stripeHeight}
        stroke={color}
        strokeWidth="8"
      />
    );
  }

  return (
    <Svg
      width={width}
      height={stripeHeight * 2} // чуть больше, чтобы влез наклон
      style={{ position: "absolute", top: 0, left: 0 }}
    >
      <Defs>
        <ClipPath id="clip">
          {/* Трапеция: верх по экрану, низ с наклоном */}
          <Polygon
            points={`
              0,0 
              ${width},0 
              ${width},${stripeHeight * 0.8} 
              0,${stripeHeight * 1.3}
            `}
          />
        </ClipPath>
      </Defs>

      <G clipPath="url(#clip)">{lines}</G>
    </Svg>
  );
}
