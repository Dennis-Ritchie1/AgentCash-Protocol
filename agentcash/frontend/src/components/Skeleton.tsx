import React from "react";

interface SkeletonProps {
  height?: number;
  width?: string | number;
  radius?: number;
  style?: React.CSSProperties;
}

export default function Skeleton({ height = 14, width = "100%", radius = 6, style }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        height,
        width,
        borderRadius: radius,
        background: "linear-gradient(90deg, #1a1a1a 25%, #232323 37%, #1a1a1a 63%)",
        backgroundSize: "400% 100%",
        animation: "agentcash-skeleton-pulse 1.4s ease infinite",
        ...style,
      }}
    />
  );
}
