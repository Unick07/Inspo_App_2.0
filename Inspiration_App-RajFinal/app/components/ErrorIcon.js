import Svg, { Circle, Text } from "react-native-svg";

import React from "react";

export default function ErrorIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Circle cx="8" cy="8" r="7" fill="none" stroke="red" strokeWidth="2" />
      <Text x="7" y="12" fontSize="12" fill="red" textAnchor="middle">
        i
      </Text>
    </Svg>
  );
}
