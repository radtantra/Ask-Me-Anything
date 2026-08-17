import React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

const COLORS = {
  terracotta: "#C96A5B",
};

export default function Logo({ size = 80 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        {/* Rounded Speech Bubble Outline */}
        <Path
          d="M20 30C20 21.7157 26.7157 15 35 15H65C73.2843 15 80 21.7157 80 30V55C80 63.2843 73.2843 70 65 70H45L35 80V70C26.7157 70 20 63.2843 20 55V30Z"
          stroke={COLORS.terracotta}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Small Simple Heart Centered Inside */}
        <Path
          d="M50 52L44 46C42 44 42 41 44 39C46 37 49 37 50 40C51 37 54 37 56 39C58 41 58 44 56 46L50 52Z"
          fill={COLORS.terracotta}
          stroke="none"
        />
      </Svg>
    </View>
  );
}
