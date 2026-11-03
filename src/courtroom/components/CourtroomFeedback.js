/**
 * Module: src/courtroom/components/CourtroomFeedback.js
 *
 * Centralises reusable animation and haptic choreography for courtroom interactions.
 * Feedback is enhancement-only and must never block a state transition or accessibility fallback.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { getFeedbackCue } from '../feedback/feedbackProfiles';
import {
  hapticSelection,
  runHapticPattern,
  setHapticFeedbackEnabled,
} from '../feedback/hapticDirector';
import { FeedbackFlash } from './FeedbackFlash';

// Existing phase modules import these helpers from this public component boundary.
// Re-exporting them keeps that API stable while native calls live in one director.
export {
  hapticError,
  hapticImpact,
  hapticSelection,
  hapticSuccess,
} from '../feedback/hapticDirector';

const FEEDBACK_SETTING_KEY = '@casebound/settings/feedback/v1';

const CourtroomFeedbackContext = createContext(null);

export function CourtroomFeedbackProvider({ children }) {
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [cue, setCue] = useState(null);
  const cueId = useRef(0);
  const motionEnabled = effectsEnabled && !systemReduceMotion;

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(FEEDBACK_SETTING_KEY)
      .then((value) => {
        if (!mounted || value === null) return;
        const next = value === 'on';
        setHapticFeedbackEnabled(next);
        setEffectsEnabled(next);
      })
      .catch(() => {});

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (mounted) setSystemReduceMotion(reduced);
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setSystemReduceMotion,
    );

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  const toggleEffects = useCallback(() => {
    setEffectsEnabled((current) => {
      const next = !current;
      setHapticFeedbackEnabled(next);
      AsyncStorage.setItem(FEEDBACK_SETTING_KEY, next ? 'on' : 'off').catch(
        () => {},
      );
      if (next) hapticSelection();
      return next;
    });
  }, []);

  const emit = useCallback(
    (cueName) => {
      const definition = getFeedbackCue(cueName);
      if (!definition || !effectsEnabled) return;
      cueId.current += 1;
      setCue({ ...definition, id: cueId.current });
      runHapticPattern(definition.haptic);
    },
    [effectsEnabled],
  );

  const value = useMemo(
    () => ({
      effectsEnabled,
      emit,
      motionEnabled,
      systemReduceMotion,
      toggleEffects,
    }),
    [
      effectsEnabled,
      emit,
      motionEnabled,
      systemReduceMotion,
      toggleEffects,
    ],
  );

  return (
    <CourtroomFeedbackContext.Provider value={value}>
      <View style={styles.providerRoot}>
        {children}
        <FeedbackFlash cue={cue} motionEnabled={motionEnabled} />
      </View>
    </CourtroomFeedbackContext.Provider>
  );
}

export function useCourtroomFeedback() {
  const context = useContext(CourtroomFeedbackContext);
  if (!context) {
    throw new Error(
      'useCourtroomFeedback must be used inside CourtroomFeedbackProvider',
    );
  }
  return context;
}

export function MotionReveal({
  children,
  delay = 0,
  style,
  triggerKey,
  variant = 'rise',
  ...viewProps
}) {
  const { motionEnabled } = useCourtroomFeedback();
  const motion = useRef(new Animated.Value(motionEnabled ? 0 : 1)).current;

  useEffect(() => {
    motion.stopAnimation();
    if (!motionEnabled) {
      motion.setValue(1);
      return undefined;
    }

    motion.setValue(0);
    const animation = Animated.spring(motion, {
      toValue: 1,
      delay,
      speed: variant === 'slam' ? 30 : 22,
      bounciness: variant === 'pop' ? 10 : variant === 'slam' ? 5 : 6,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, motion, motionEnabled, triggerKey, variant]);

  const translateDistance = variant === 'slam' ? -20 : 18;
  const startScale =
    variant === 'pop' ? 0.9 : variant === 'slam' ? 1.14 : 0.985;

  return (
    <Animated.View
      {...viewProps}
      style={[
        style,
        {
          opacity: motion,
          transform: [
            {
              translateY: motion.interpolate({
                inputRange: [0, 1],
                outputRange: [translateDistance, 0],
              }),
            },
            {
              scale: motion.interpolate({
                inputRange: [0, 1],
                outputRange: [startScale, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function FeedbackToggle({ compact = false }) {
  const {
    effectsEnabled,
    systemReduceMotion,
    toggleEffects,
  } = useCourtroomFeedback();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Motion and haptic feedback"
      accessibilityHint={
        systemReduceMotion
          ? 'System reduced motion is active; this switch still controls haptics'
          : 'Controls interface motion and haptic responses'
      }
      accessibilityState={{ checked: effectsEnabled }}
      hitSlop={6}
      onPress={toggleEffects}
      style={({ pressed }) => [
        styles.feedbackToggle,
        compact && styles.feedbackToggleCompact,
        effectsEnabled && styles.feedbackToggleEnabled,
        pressed && styles.feedbackTogglePressed,
      ]}
    >
      <View
        style={[
          styles.feedbackToggleDot,
          effectsEnabled && styles.feedbackToggleDotEnabled,
        ]}
      />
      <Text
        style={[
          styles.feedbackToggleText,
          effectsEnabled && styles.feedbackToggleTextEnabled,
        ]}
      >
        FX
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  providerRoot: {
    flex: 1,
  },
  feedbackToggle: {
    minWidth: 52,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2B3A52',
    backgroundColor: '#101826',
  },
  feedbackToggleCompact: {
    minWidth: 48,
  },
  feedbackToggleEnabled: {
    borderColor: '#28655F',
    backgroundColor: '#123734',
  },
  feedbackTogglePressed: {
    opacity: 0.74,
    transform: [{ scale: 0.97 }],
  },
  feedbackToggleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9AA9BE',
  },
  feedbackToggleDotEnabled: {
    backgroundColor: '#5FD5C4',
  },
  feedbackToggleText: {
    color: '#9AA9BE',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  feedbackToggleTextEnabled: {
    color: '#5FD5C4',
  },
});
