import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  View,
  Text,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { questionBank } from "../data/questions";
import Logo from "../components/Logo";
import useSettings from "../store/useSettings";

const { width, height } = Dimensions.get("window");
const SWIPE_THRESHOLD = 100;

const LIGHT = {
  background: "#FAF7F2",
  text: "#4A4238",
  card: "#FFFFFF",
  borderAccent: "#EB805A",
};

const DARK = {
  background: "#1A1714",
  text: "#F0EBE1",
  card: "#252220",
  borderAccent: "#EB805A",
};

export default function QuestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { relationship, depth } = useLocalSearchParams();
  const { isDarkMode, isHapticEnabled } = useSettings();
  const C = isDarkMode ? DARK : LIGHT;

  const triggerHaptic = useCallback(
    (style) => {
      if (isHapticEnabled) Haptics.impactAsync(style);
    },
    [isHapticEnabled],
  );

  const triggerNotificationHaptic = useCallback(
    (type) => {
      if (isHapticEnabled) Haptics.notificationAsync(type);
    },
    [isHapticEnabled],
  );

  // Shuffle questions immediately
  const shuffledQuestions = useMemo(() => {
    if (relationship && depth && questionBank[relationship]?.[depth]) {
      const questions = [...questionBank[relationship][depth]];
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
      return questions;
    }
    return [];
  }, [relationship, depth]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const logoTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoTranslateY, {
          toValue: -4,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslateY, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ]),
    );
    floatAnimation.start();
    return () => floatAnimation.stop();
  }, []);

  const getNextQuestion = useCallback(() => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex((prev) => (prev + 1) % shuffledQuestions.length);
  }, [shuffledQuestions.length, triggerHaptic]);

  const getPreviousQuestion = useCallback(() => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [triggerHaptic]);

  const animateCard = (direction, callback) => {
    const targetX = direction * (width + 50);
    const targetY = direction * 30;
    Animated.timing(position, {
      toValue: { x: targetX, y: targetY },
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      callback();
      position.setValue({ x: -direction * (width + 50), y: -direction * 30 });
      Animated.spring(position, {
        toValue: { x: 0, y: 0 },
        friction: 8,
        useNativeDriver: true,
      }).start();
    });
  };

  const currentIndexRef = useRef(currentIndex);
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        const isFirstCard = currentIndexRef.current === 0;
        const isSwipingLeft = gestureState.dx < 0;

        position.setValue({
          x:
            isFirstCard && isSwipingLeft
              ? gestureState.dx * 0.18 // strong resistance at first card
              : gestureState.dx,
          y: gestureState.dy * 0.2,
        });
      },
      onPanResponderRelease: (evt, gestureState) => {
        const isFirstCard = currentIndexRef.current === 0;
        const isSwipingLeft = gestureState.dx < -SWIPE_THRESHOLD;

        if (gestureState.dx > SWIPE_THRESHOLD) {
          animateCard(1, getNextQuestion);
        } else if (isSwipingLeft) {
          if (isFirstCard) {
            // Soft bounce back with haptic warning
            if (isHapticEnabled) {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning,
              );
            }
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              friction: 6,
              tension: 40,
              useNativeDriver: true,
            }).start();
          } else {
            animateCard(-1, getPreviousQuestion);
          }
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  const handleExit = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const currentQuestion = shuffledQuestions[currentIndex] || "";

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />

      {/* X Button */}
      <View
        style={{
          position: "absolute",
          top: insets.top + 16,
          right: 20,
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={handleExit}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: C.background,
            borderRadius: 22,
          }}
        >
          <X color={C.text} size={24} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      {/* Question Card */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 60,
        }}
      >
        <Animated.View
          {...panResponder.panHandlers}
          style={{
            width: width - 32,
            height: height - insets.top - insets.bottom - 140,
            backgroundColor: C.card,
            borderRadius: 32,
            padding: 32,
            borderWidth: 0.5,
            borderColor: `${C.borderAccent}4D`,
            shadowColor: C.text,
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: isDarkMode ? 0.3 : 0.08,
            shadowRadius: 24,
            elevation: 8,
            transform: [{ translateX: position.x }, { translateY: position.y }],
          }}
        >
          {/* Logo top-left */}
          <Animated.View
            style={{
              position: "absolute",
              top: 28,
              left: 28,
              transform: [{ translateY: logoTranslateY }],
            }}
          >
            <Logo size={64} />
          </Animated.View>

          {/* Question Text */}
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              paddingTop: 40,
              paddingHorizontal: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Lora_700Bold",
                fontSize: 30,
                lineHeight: 44,
                color: C.text,
                textAlign: "left",
              }}
            >
              {currentQuestion}
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Swipe Instructions */}
      <View
        style={{
          position: "absolute",
          bottom: insets.bottom + 24,
          left: 0,
          right: 0,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 13,
            color: C.text,
            opacity: 0.4,
          }}
        >
          Swipe right for next • Swipe left for previous
        </Text>
      </View>
    </View>
  );
}
