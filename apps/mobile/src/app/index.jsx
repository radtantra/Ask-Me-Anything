import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Users, Heart, Settings } from "lucide-react-native";
import Logo from "../components/Logo";
import SettingsModal from "../components/SettingsModal";
import useSettings from "../store/useSettings";

const { width } = Dimensions.get("window");

const LIGHT = {
  background: "#FAF7F2",
  text: "#4A4238",
  accent: "#F2EDE4",
  terracotta: "#C96A5B",
  lightCircle: "#D9D2C5",
  mediumCircle: "#D9D2C5",
  deepCircle: "#C4BCAE",
  selected: "#8B7E66",
  subtext: "#8B7E66",
};

const DARK = {
  background: "#1A1714",
  text: "#F0EBE1",
  accent: "#2D2926",
  terracotta: "#D4785A",
  lightCircle: "#4A4540",
  mediumCircle: "#5A5550",
  deepCircle: "#4A4540",
  selected: "#C4B89A",
  subtext: "#A09585",
};

export default function LandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [relationship, setRelationship] = useState(null);
  const [depth, setDepth] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const { isDarkMode, isHapticEnabled, loadSettings } = useSettings();
  const C = isDarkMode ? DARK : LIGHT;

  // Load persisted settings once on mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Logo breathing animation
  const logoScale = useRef(new Animated.Value(1)).current;
  const logoTranslateY = useRef(new Animated.Value(0)).current;

  // Reset state when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setIsNavigating(false);
      setDepth(null);
    }, []),
  );

  useEffect(() => {
    const breatheAnimation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 1.05,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(logoTranslateY, {
            toValue: -3,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(logoTranslateY, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    breatheAnimation.start();
    return () => breatheAnimation.stop();
  }, []);

  const triggerHaptic = useCallback(
    (style) => {
      if (isHapticEnabled) Haptics.impactAsync(style);
    },
    [isHapticEnabled],
  );

  const handleSelection = useCallback(
    (type, value) => {
      if (isNavigating) return;
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
      if (type === "relationship") {
        setRelationship(value);
      } else {
        setDepth(value);
        setIsNavigating(true);
        setTimeout(() => {
          router.push({
            pathname: "/questions",
            params: { relationship, depth: value },
          });
        }, 400);
      }
    },
    [relationship, router, isNavigating, triggerHaptic],
  );

  return (
    <View
      style={{ flex: 1, backgroundColor: C.background, paddingTop: insets.top }}
    >
      <StatusBar style={isDarkMode ? "light" : "dark"} />

      {/* Settings button — top right */}
      <View
        style={{
          position: "absolute",
          top: insets.top + 12,
          right: 20,
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
            setSettingsVisible(true);
          }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: C.accent,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Settings size={18} color={C.subtext} strokeWidth={1.8} />
        </TouchableOpacity>
      </View>

      <View
        style={{ flex: 1, paddingHorizontal: 40, justifyContent: "center" }}
      >
        {/* Logo and Title */}
        <View style={{ marginBottom: 60, alignItems: "center" }}>
          <Animated.View
            style={{
              marginBottom: 24,
              transform: [{ scale: logoScale }, { translateY: logoTranslateY }],
            }}
          >
            <Logo size={120} />
          </Animated.View>
          <Text
            style={{
              fontFamily: "Lora_700Bold",
              fontSize: 32,
              color: C.text,
              letterSpacing: -0.5,
            }}
          >
            ask me anything
          </Text>
          <Text
            style={{
              fontFamily: "Lora_400Regular",
              fontSize: 15,
              color: C.text,
              opacity: 0.65,
              marginTop: 8,
              letterSpacing: 0.2,
            }}
          >
            questions that bring you closer.
          </Text>
        </View>

        {/* Relationship Type Selection */}
        <View style={{ marginBottom: 40 }}>
          <Text
            style={{
              fontFamily: "Lora_400Regular",
              fontSize: 15,
              color: C.text,
              opacity: 0.6,
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            Choose your relationship type
          </Text>
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                backgroundColor:
                  relationship === "friends" ? C.accent : C.accent,
                paddingVertical: 18,
                borderRadius: 30,
                alignItems: "center",
                borderWidth: 1,
                borderColor:
                  relationship === "friends" ? C.selected : "transparent",
                flexDirection: "row",
                justifyContent: "center",
                gap: 10,
              }}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setRelationship("friends");
                setDepth(null);
              }}
            >
              <Users
                size={20}
                color={relationship === "friends" ? C.selected : C.text}
              />
              <Text
                style={{
                  fontFamily:
                    relationship === "friends"
                      ? "DMSans_700Bold"
                      : "DMSans_400Regular",
                  fontSize: 18,
                  color: relationship === "friends" ? C.selected : C.text,
                }}
              >
                Friends
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                backgroundColor: C.accent,
                paddingVertical: 18,
                borderRadius: 30,
                alignItems: "center",
                borderWidth: 1,
                borderColor:
                  relationship === "romantic" ? C.selected : "transparent",
                flexDirection: "row",
                justifyContent: "center",
                gap: 10,
              }}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setRelationship("romantic");
                setDepth(null);
              }}
            >
              <Heart
                size={20}
                color={relationship === "romantic" ? C.selected : C.text}
              />
              <Text
                style={{
                  fontFamily:
                    relationship === "romantic"
                      ? "DMSans_700Bold"
                      : "DMSans_400Regular",
                  fontSize: 18,
                  color: relationship === "romantic" ? C.selected : C.text,
                }}
              >
                Romantic Relationship
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Depth Selection */}
        {relationship && (
          <Animated.View style={{ marginBottom: 40 }}>
            <Text
              style={{
                fontFamily: "Lora_400Regular",
                fontSize: 15,
                color: C.text,
                opacity: 0.6,
                marginBottom: 16,
                textAlign: "center",
              }}
            >
              Select the depth of your conversation
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 10,
              }}
            >
              {/* Light */}
              <TouchableOpacity
                disabled={isNavigating}
                onPress={() => handleSelection("depth", "light")}
                style={{ alignItems: "center", gap: 12 }}
              >
                <Animated.View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    borderWidth: depth === "light" ? 3 : 1.5,
                    borderColor: depth === "light" ? C.selected : C.lightCircle,
                    backgroundColor: "transparent",
                    transform: [{ scale: depth === "light" ? 1.1 : 1 }],
                  }}
                />
                <Text
                  style={{
                    fontFamily:
                      depth === "light"
                        ? "DMSans_500Medium"
                        : "DMSans_400Regular",
                    fontSize: 14,
                    color: C.text,
                    opacity: 0.8,
                  }}
                >
                  Light
                </Text>
              </TouchableOpacity>

              {/* Medium */}
              <TouchableOpacity
                disabled={isNavigating}
                onPress={() => handleSelection("depth", "medium")}
                style={{ alignItems: "center", gap: 12 }}
              >
                <Animated.View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: C.mediumCircle,
                    borderWidth: depth === "medium" ? 3 : 0,
                    borderColor: C.selected,
                    transform: [{ scale: depth === "medium" ? 1.1 : 1 }],
                  }}
                />
                <Text
                  style={{
                    fontFamily:
                      depth === "medium"
                        ? "DMSans_500Medium"
                        : "DMSans_400Regular",
                    fontSize: 14,
                    color: C.text,
                    opacity: 0.8,
                  }}
                >
                  Medium
                </Text>
              </TouchableOpacity>

              {/* Deep */}
              <TouchableOpacity
                disabled={isNavigating}
                onPress={() => handleSelection("depth", "deep")}
                style={{ alignItems: "center", gap: 12 }}
              >
                <Animated.View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: C.deepCircle,
                    borderWidth: depth === "deep" ? 3 : 0,
                    borderColor: C.selected,
                    transform: [{ scale: depth === "deep" ? 1.1 : 1 }],
                  }}
                />
                <Text
                  style={{
                    fontFamily:
                      depth === "deep"
                        ? "DMSans_500Medium"
                        : "DMSans_400Regular",
                    fontSize: 14,
                    color: C.text,
                    opacity: 0.8,
                  }}
                >
                  Deep
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>

      {/* Settings Modal */}
      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
}
