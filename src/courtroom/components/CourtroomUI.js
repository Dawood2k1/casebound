/**
 * Module: src/courtroom/components/CourtroomUI.js
 *
 * Defines the shared courtroom shell, controls, panels, meters and evidence tokens.
 * Responsive and accessibility behaviour is centralised here to keep phase layouts consistent.
 */
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useRef } from 'react';

import {
  FeedbackToggle,
  MotionReveal,
  useCourtroomFeedback,
} from './CourtroomFeedback';
import { useCourtroomSfx } from './CourtroomSfx';
import { CounselAssistance } from './CounselAssistance';

export const courtroomColors = {
  background: '#070B12',
  panel: '#101826',
  panelRaised: '#172236',
  border: '#2B3A52',
  text: '#F4EEDF',
  muted: '#9AA9BE',
  amber: '#F4B84A',
  amberSoft: '#3C2B12',
  teal: '#5FD5C4',
  tealSoft: '#123734',
  danger: '#F07A76',
  dangerSoft: '#3C1D22',
  blue: '#79A7FF',
  black: '#000000',
};

export function CourtroomShell({
  eyebrow,
  title,
  step,
  children,
  footer,
  onExit,
}) {
  const { width } = useWindowDimensions();
  const { enabled: sfxEnabled, toggle: toggleSfx } = useCourtroomSfx();
  const { motionEnabled } = useCourtroomFeedback();
  const horizontalPadding = width >= 768 ? 32 : width < 380 ? 16 : 20;
  const targetProgress = Math.max(4, ((step + 1) / 7) * 100);
  const progressMotion = useRef(
    new Animated.Value(Math.max(4, (step / 7) * 100)),
  ).current;

  useEffect(() => {
    progressMotion.stopAnimation();
    if (!motionEnabled) {
      progressMotion.setValue(targetProgress);
      return undefined;
    }
    const animation = Animated.timing(progressMotion, {
      toValue: targetProgress,
      duration: 520,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [motionEnabled, progressMotion, targetProgress]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View pointerEvents="none" style={styles.ambientLayer}>
        <View style={styles.ambientGlowAmber} />
        <View style={styles.ambientGlowBlue} />
      </View>
      <View
        style={[
          styles.topBar,
          width < 380 && styles.topBarCompact,
          { paddingHorizontal: horizontalPadding },
        ]}
      >
        <View style={styles.brandBlock}>
          <Text style={[styles.brand, width < 370 && styles.brandCompact]}>
            CASEBOUND
          </Text>
          <Text
            style={[
              styles.brandMode,
              width < 370 && styles.brandModeCompact,
            ]}
          >
            BURDEN OF PROOF
          </Text>
        </View>
        <View style={styles.topBarActions}>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Courtroom sound effects"
            accessibilityState={{ checked: sfxEnabled }}
            onPress={toggleSfx}
            hitSlop={8}
            style={({ pressed }) => [
              styles.sfxButton,
              width < 380 && styles.sfxButtonCompact,
              sfxEnabled && styles.sfxButtonEnabled,
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.sfxDot,
                sfxEnabled && styles.sfxDotEnabled,
              ]}
            />
            <Text
              style={[
                styles.sfxText,
                sfxEnabled && styles.sfxTextEnabled,
              ]}
            >
              SFX
            </Text>
          </Pressable>
          <FeedbackToggle compact />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Leave courtroom case"
            onPress={onExit}
            hitSlop={8}
            style={({ pressed }) => [
              styles.exitButton,
              width < 380 && styles.exitButtonCompact,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.exitText}>EXIT</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: progressMotion.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <MotionReveal
          delay={30}
          style={styles.heading}
          triggerKey={`${step}:${title}:heading`}
        >
          <View style={styles.eyebrowRow}>
            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.stepText}>{step + 1} / 7</Text>
          </View>
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              width < 390 && styles.titleCompact,
            ]}
          >
            {title}
          </Text>
        </MotionReveal>
        <MotionReveal
          delay={95}
          triggerKey={`${step}:${title}:content`}
        >
          <CounselAssistance />
          {children}
        </MotionReveal>
      </ScrollView>

      {footer ? (
        <View style={styles.footer}>
          <View
            style={[
              styles.footerInner,
              { paddingHorizontal: horizontalPadding },
            ]}
          >
            {footer}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function CaseButton({
  label,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        variant === 'primary' && styles.actionPrimary,
        variant === 'secondary' && styles.actionSecondary,
        variant === 'danger' && styles.actionDanger,
        disabled && styles.actionDisabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.actionLabel,
          variant === 'primary'
            ? styles.actionPrimaryLabel
            : styles.actionSecondaryLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SectionLabel({ children, tone = 'amber' }) {
  return (
    <Text
      style={[
        styles.sectionLabel,
        tone === 'teal' && styles.sectionLabelTeal,
        tone === 'danger' && styles.sectionLabelDanger,
      ]}
    >
      {children}
    </Text>
  );
}

export function InfoPanel({ title, children, tone = 'neutral', style }) {
  return (
    <View
      style={[
        styles.infoPanel,
        tone === 'amber' && styles.infoPanelAmber,
        tone === 'teal' && styles.infoPanelTeal,
        tone === 'danger' && styles.infoPanelDanger,
        style,
      ]}
    >
      {title ? <Text style={styles.infoTitle}>{title}</Text> : null}
      <Text style={styles.infoCopy}>{children}</Text>
    </View>
  );
}

export function EvidenceToken({
  evidence,
  selected,
  admitted,
  onPress,
  disabled,
}) {
  const initials = evidence.title
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.evidenceToken,
        selected && styles.evidenceTokenSelected,
        admitted && styles.evidenceTokenAdmitted,
        disabled && styles.evidenceTokenDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={styles.evidenceIcon}>
        <Text style={styles.evidenceInitials}>{initials}</Text>
      </View>
      <View style={styles.evidenceText}>
        <Text numberOfLines={2} style={styles.evidenceTitle}>
          {evidence.title}
        </Text>
        <Text style={styles.evidenceState}>
          {admitted
            ? 'USED IN COURT'
            : evidence.reliability === 'verified'
              ? 'CHECKED'
              : evidence.reliability === 'supported'
                ? 'FOUND'
                : 'NEW'}
        </Text>
      </View>
    </Pressable>
  );
}

export function Meter({ value, label, tone = 'teal', showValue = true }) {
  const { motionEnabled } = useCourtroomFeedback();
  const animatedValue = useRef(new Animated.Value(value)).current;

  useEffect(() => {
    animatedValue.stopAnimation();
    if (!motionEnabled) {
      animatedValue.setValue(value);
      return undefined;
    }
    const animation = Animated.spring(animatedValue, {
      toValue: value,
      speed: 20,
      bounciness: 3,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [animatedValue, motionEnabled, value]);

  return (
    <View>
      <View style={styles.meterTop}>
        <Text style={styles.meterLabel}>{label}</Text>
        {showValue ? (
          <Text style={styles.meterValue}>{Math.round(value)}%</Text>
        ) : null}
      </View>
      <View style={styles.meterTrack}>
        <Animated.View
          style={[
            styles.meterFill,
            tone === 'amber' && styles.meterFillAmber,
            tone === 'danger' && styles.meterFillDanger,
            {
              width: animatedValue.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
                extrapolate: 'clamp',
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

export function StatPill({ label, value, tone = 'neutral' }) {
  return (
    <View
      style={[
        styles.statPill,
        tone === 'teal' && styles.statPillTeal,
        tone === 'danger' && styles.statPillDanger,
      ]}
    >
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: courtroomColors.background,
  },
  ambientLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  ambientGlowAmber: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: -170,
    right: -100,
    backgroundColor: 'rgba(244, 184, 74, 0.055)',
  },
  ambientGlowBlue: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    bottom: -230,
    left: -180,
    backgroundColor: 'rgba(71, 121, 194, 0.045)',
  },
  topBar: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  topBarCompact: {
    gap: 8,
  },
  brandBlock: {
    flex: 1,
    minWidth: 0,
  },
  brand: {
    color: courtroomColors.text,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2.4,
  },
  brandCompact: {
    fontSize: 13,
    letterSpacing: 1.6,
  },
  brandMode: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.8,
    marginTop: 2,
  },
  brandModeCompact: {
    fontSize: 8,
    letterSpacing: 1.2,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 6,
  },
  sfxButton: {
    minWidth: 56,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
  },
  sfxButtonCompact: {
    minWidth: 50,
    minHeight: 44,
  },
  sfxButtonEnabled: {
    borderColor: '#6C5126',
    backgroundColor: courtroomColors.amberSoft,
  },
  sfxDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: courtroomColors.muted,
  },
  sfxDotEnabled: {
    backgroundColor: courtroomColors.amber,
  },
  sfxText: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  sfxTextEnabled: {
    color: courtroomColors.amber,
  },
  exitButton: {
    minWidth: 48,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: courtroomColors.panel,
  },
  exitButtonCompact: {
    minWidth: 44,
    minHeight: 44,
  },
  exitText: {
    color: courtroomColors.muted,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  progressTrack: {
    height: 3,
    backgroundColor: '#172033',
  },
  progressFill: {
    height: 3,
    backgroundColor: courtroomColors.amber,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: 24,
    paddingBottom: 116,
  },
  heading: {
    marginBottom: 20,
  },
  eyebrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eyebrow: {
    color: courtroomColors.amber,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  stepText: {
    color: courtroomColors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    color: courtroomColors.text,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    letterSpacing: -0.7,
  },
  titleCompact: {
    fontSize: 27,
    lineHeight: 32,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: courtroomColors.border,
    backgroundColor: '#090E17',
  },
  footerInner: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingTop: 12,
    paddingBottom: 12,
  },
  actionButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
  },
  actionPrimary: {
    backgroundColor: courtroomColors.amber,
    borderColor: courtroomColors.amber,
  },
  actionSecondary: {
    backgroundColor: courtroomColors.panelRaised,
    borderColor: courtroomColors.border,
  },
  actionDanger: {
    backgroundColor: courtroomColors.dangerSoft,
    borderColor: courtroomColors.danger,
  },
  actionDisabled: {
    opacity: 0.4,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.25,
    textAlign: 'center',
  },
  actionPrimaryLabel: {
    color: '#1A1206',
  },
  actionSecondaryLabel: {
    color: courtroomColors.text,
  },
  pressed: {
    opacity: 0.76,
    transform: [{ scale: 0.99 }],
  },
  sectionLabel: {
    color: courtroomColors.amber,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  sectionLabelTeal: {
    color: courtroomColors.teal,
  },
  sectionLabelDanger: {
    color: courtroomColors.danger,
  },
  infoPanel: {
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    borderRadius: 16,
    padding: 16,
  },
  infoPanelAmber: {
    borderColor: '#6C5126',
    backgroundColor: courtroomColors.amberSoft,
  },
  infoPanelTeal: {
    borderColor: '#28655F',
    backgroundColor: courtroomColors.tealSoft,
  },
  infoPanelDanger: {
    borderColor: '#704047',
    backgroundColor: courtroomColors.dangerSoft,
  },
  infoTitle: {
    color: courtroomColors.text,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 5,
  },
  infoCopy: {
    color: courtroomColors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  evidenceToken: {
    width: 154,
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    padding: 10,
  },
  evidenceTokenSelected: {
    borderColor: courtroomColors.amber,
    backgroundColor: courtroomColors.amberSoft,
  },
  evidenceTokenAdmitted: {
    borderColor: courtroomColors.teal,
  },
  evidenceTokenDisabled: {
    opacity: 0.42,
  },
  evidenceIcon: {
    width: 36,
    height: 44,
    borderRadius: 9,
    backgroundColor: '#253148',
    borderWidth: 1,
    borderColor: '#3D4D69',
    alignItems: 'center',
    justifyContent: 'center',
  },
  evidenceInitials: {
    color: courtroomColors.amber,
    fontSize: 11,
    fontWeight: '900',
  },
  evidenceText: {
    flex: 1,
  },
  evidenceTitle: {
    color: courtroomColors.text,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
  },
  evidenceState: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  meterTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 7,
  },
  meterLabel: {
    color: courtroomColors.muted,
    flex: 1,
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
    lineHeight: 16,
    minWidth: 0,
    textTransform: 'uppercase',
  },
  meterValue: {
    color: courtroomColors.text,
    flexShrink: 0,
    fontSize: 12,
    fontWeight: '900',
    minWidth: 42,
    textAlign: 'right',
  },
  meterTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#202A3D',
  },
  meterFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: courtroomColors.teal,
  },
  meterFillAmber: {
    backgroundColor: courtroomColors.amber,
  },
  meterFillDanger: {
    backgroundColor: courtroomColors.danger,
  },
  statPill: {
    flex: 1,
    minWidth: 90,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
    padding: 12,
  },
  statPillTeal: {
    borderColor: '#28655F',
  },
  statPillDanger: {
    borderColor: '#704047',
  },
  statValue: {
    color: courtroomColors.text,
    fontSize: 21,
    fontWeight: '900',
  },
  statLabel: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 2,
  },
});
