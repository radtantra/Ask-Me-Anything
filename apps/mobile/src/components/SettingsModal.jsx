import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Switch,
  ScrollView,
  Pressable,
  Dimensions,
} from "react-native";
import { X, BookOpen, Moon, Vibrate } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import useSettings from "../store/useSettings";

const { height } = Dimensions.get("window");

const LIGHT = {
  background: "#FAF7F2",
  card: "#FFFFFF",
  text: "#4A4238",
  subtext: "#8B7E66",
  accent: "#F2EDE4",
  border: "#E8E2D9",
  terracotta: "#C96A5B",
  switchTrack: "#C96A5B",
  overlay: "rgba(74, 66, 56, 0.35)",
};

const DARK = {
  background: "#1A1714",
  card: "#252220",
  text: "#F0EBE1",
  subtext: "#A09585",
  accent: "#2D2926",
  border: "#3A3530",
  terracotta: "#D4785A",
  switchTrack: "#D4785A",
  overlay: "rgba(0, 0, 0, 0.55)",
};

const HOW_TO_PLAY = [
  {
    step: "1",
    title: "Choose your relationship",
    body: "Select whether you're playing with a friend or a romantic partner.",
  },
  {
    step: "2",
    title: "Pick a depth",
    body: "Light for easy conversation starters, Medium to go a bit deeper, Deep for meaningful connection.",
  },
  {
    step: "3",
    title: "Take turns answering",
    body: "One person reads the question aloud. Both of you answer. No right or wrong — just honest.",
  },
  {
    step: "4",
    title: "Swipe to explore",
    body: "Swipe right for the next question. Swipe left to revisit the previous one.",
  },
];

export default function SettingsModal({ visible, onClose }) {
  const { isDarkMode, isHapticEnabled, toggleDarkMode, toggleHaptic } =
    useSettings();

  const C = isDarkMode ? DARK : LIGHT;

  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 22,
          tension: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  const handleToggleDark = () => {
    if (isHapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleDarkMode();
  };

  const handleToggleHaptic = () => {
    if (isHapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleHaptic();
  };

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
      }}
    >
      {/* Backdrop */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: fadeAnim,
        }}
      >
        <Pressable
          onPress={onClose}
          style={{ flex: 1, backgroundColor: C.overlay }}
        />
      </Animated.View>

      {/* Sheet */}
      <Animated.View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: C.background,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          maxHeight: height * 0.88,
          transform: [{ translateY: slideAnim }],
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
          elevation: 16,
        }}
      >
        {/* Drag handle */}
        <View
          style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}
        >
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: C.border,
            }}
          />
        </View>

        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: C.border,
          }}
        >
          <Text
            style={{ fontFamily: "Lora_700Bold", fontSize: 20, color: C.text }}
          >
            Settings
          </Text>
          <TouchableOpacity
            onPress={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: C.accent,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={18} color={C.subtext} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 }}
        >
          {/* Toggle rows */}
          <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
            <ToggleRow
              icon={<Moon size={18} color={C.terracotta} strokeWidth={1.8} />}
              label="Dark Mode"
              value={isDarkMode}
              onToggle={handleToggleDark}
              C={C}
            />
            <View style={{ height: 1, backgroundColor: C.border }} />
            <ToggleRow
              icon={
                <Vibrate size={18} color={C.terracotta} strokeWidth={1.8} />
              }
              label="Haptic Feedback"
              value={isHapticEnabled}
              onToggle={handleToggleHaptic}
              C={C}
            />
          </View>

          {/* How to Play */}
          <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
              }}
            >
              <BookOpen size={18} color={C.terracotta} strokeWidth={1.8} />
              <Text
                style={{
                  fontFamily: "Lora_700Bold",
                  fontSize: 16,
                  color: C.text,
                }}
              >
                How to Play
              </Text>
            </View>

            {HOW_TO_PLAY.map((item) => (
              <View
                key={item.step}
                style={{
                  flexDirection: "row",
                  gap: 14,
                  marginBottom: 18,
                }}
              >
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    backgroundColor: `${C.terracotta}22`,
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 1,
                    flexShrink: 0,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "DMSans_700Bold",
                      fontSize: 12,
                      color: C.terracotta,
                    }}
                  >
                    {item.step}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "DMSans_700Bold",
                      fontSize: 14,
                      color: C.text,
                      marginBottom: 3,
                    }}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "DMSans_400Regular",
                      fontSize: 13,
                      color: C.subtext,
                      lineHeight: 19,
                    }}
                  >
                    {item.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function ToggleRow({ icon, label, value, onToggle, C }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        {icon}
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 15,
            color: C.text,
          }}
        >
          {label}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: C.border, true: C.switchTrack }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={C.border}
      />
    </View>
  );
}
