/**
 * Module: src/courtroom/components/FeedbackFlash.js
 *
 * Renders the non-blocking milestone overlay shared by evidence, theory, objection and verdict events.
 * Reduced-motion users receive the final game state without this transient visual choreography.
 */
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export function FeedbackFlash({ cue, motionEnabled }) {
  const motion = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    motion.stopAnimation();
    if (!cue || !motionEnabled) {
      motion.setValue(0);
      return undefined;
    }

    motion.setValue(0);
    const animation = Animated.sequence([
      Animated.spring(motion, {
        toValue: 1,
        speed: 30,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.delay(440),
      Animated.timing(motion, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [cue, motion, motionEnabled]);

  if (!cue || !motionEnabled) return null;

  return (
    <View style={styles.layer}>
      <Animated.View
        style={[
          styles.wash,
          cue.tone === 'teal' && styles.washTeal,
          cue.tone === 'danger' && styles.washDanger,
          { opacity: motion },
        ]}
      />
      <Animated.View
        style={[
          styles.frame,
          cue.tone === 'teal' && styles.frameTeal,
          cue.tone === 'danger' && styles.frameDanger,
          {
            opacity: motion,
            transform: [
              {
                scale: motion.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1.045, 1],
                }),
              },
            ],
          },
        ]}
      />
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[
          styles.card,
          cue.tone === 'teal' && styles.cardTeal,
          cue.tone === 'danger' && styles.cardDanger,
          {
            opacity: motion,
            transform: [
              {
                translateY: motion.interpolate({
                  inputRange: [0, 1],
                  outputRange: [24, 0],
                }),
              },
              {
                scale: motion.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.88, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View
          style={[
            styles.marker,
            cue.tone === 'teal' && styles.markerTeal,
            cue.tone === 'danger' && styles.markerDanger,
          ]}
        >
          <Text
            style={[
              styles.markerText,
              cue.tone === 'teal' && styles.textTeal,
              cue.tone === 'danger' && styles.textDanger,
            ]}
          >
            {cue.marker}
          </Text>
        </View>
        <View style={styles.copy}>
          <Text
            style={[
              styles.label,
              cue.tone === 'teal' && styles.textTeal,
              cue.tone === 'danger' && styles.textDanger,
            ]}
          >
            {cue.label}
          </Text>
          <Text style={styles.detail}>{cue.detail}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    pointerEvents: 'none',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  wash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(244, 184, 74, 0.09)',
  },
  washTeal: {
    backgroundColor: 'rgba(95, 213, 196, 0.08)',
  },
  washDanger: {
    backgroundColor: 'rgba(240, 122, 118, 0.1)',
  },
  frame: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 4,
    borderColor: '#F4B84A',
  },
  frameTeal: {
    borderColor: '#5FD5C4',
  },
  frameDanger: {
    borderColor: '#F07A76',
  },
  card: {
    width: '100%',
    maxWidth: 520,
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#7E6030',
    backgroundColor: 'rgba(20, 14, 6, 0.97)',
    padding: 14,
  },
  cardTeal: {
    borderColor: '#2F776F',
    backgroundColor: 'rgba(7, 28, 27, 0.97)',
  },
  cardDanger: {
    borderColor: '#884A50',
    backgroundColor: 'rgba(37, 13, 18, 0.97)',
  },
  marker: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#F4B84A',
    backgroundColor: '#271B08',
  },
  markerTeal: {
    borderColor: '#5FD5C4',
    backgroundColor: '#0B2B28',
  },
  markerDanger: {
    borderColor: '#F07A76',
    backgroundColor: '#321419',
  },
  markerText: {
    color: '#F4B84A',
    fontSize: 17,
    fontWeight: '900',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    color: '#F4B84A',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  detail: {
    color: '#D2C9B8',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  textTeal: {
    color: '#5FD5C4',
  },
  textDanger: {
    color: '#F07A76',
  },
});
