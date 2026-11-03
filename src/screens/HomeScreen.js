/**
 * Module: src/screens/HomeScreen.js
 *
 * Presents the primary navigation choices and Casebound visual identity.
 * The home screen routes to product areas but does not own case or cloud state.
 */
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { colors, radii, shadows, spacing } from '../theme';

const homeArtwork = require('../../assets/courtroom/archive-scene.jpg');

function DeskOption({ eyebrow, title, description, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={`Open ${title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.deskOption,
        pressed && styles.deskOptionPressed,
      ]}
    >
      <View style={styles.deskOptionCopy}>
        <Text style={styles.deskOptionEyebrow}>{eyebrow}</Text>
        <Text style={styles.deskOptionTitle}>{title}</Text>
        <Text style={styles.deskOptionDescription}>{description}</Text>
      </View>
      <View style={styles.deskOptionArrow}>
        <Text style={styles.deskOptionArrowText}>›</Text>
      </View>
    </Pressable>
  );
}

export function HomeScreen({ navigation }) {
  return (
    <Screen
      topInset
      eyebrow="Interactive courtroom mystery"
      title="CASEBOUND"
    >
      <Text style={styles.tagline}>
        Search the scene. Break the witness story. Change the verdict.
      </Text>

      <ImageBackground
        accessibilityIgnoresInvertColors
        source={homeArtwork}
        style={styles.hero}
        imageStyle={styles.heroImage}
      >
        <View style={styles.heroShade} />
        <View style={styles.heroTop}>
          <Text style={styles.heroBadge}>CASE DESK OPEN</Text>
          <Text style={styles.heroStatus}>AUTO-SAVE ACTIVE</Text>
        </View>

        <View style={styles.heroCopy}>
          <Text style={styles.heroKicker}>YOUR NEXT OBJECTION</Text>
          <Text style={styles.heroTitle}>Find the impossible detail.</Text>
          <Text style={styles.heroDescription}>
            Examine scenes, connect the evidence and challenge the story that
            does not survive your reasoning.
          </Text>
          <PrimaryButton
            accessibilityHint="Open the playable case library"
            label="Play Casebound"
            onPress={() => navigation.navigate('CaseLibrary')}
            style={styles.playButton}
          />
        </View>
      </ImageBackground>

      <View style={styles.deskHeading}>
        <Text style={styles.deskHeadingEyebrow}>YOUR DESK</Text>
        <Text style={styles.deskHeadingCopy}>
          Everything outside the courtroom lives here, away from the case
          itself.
        </Text>
      </View>

      <DeskOption
        eyebrow="NEW PLAYER"
        title="How to play"
        description="Learn the investigation loop in under a minute."
        onPress={() => navigation.navigate('HowToPlay')}
      />
      <DeskOption
        eyebrow="PROGRESS"
        title="Save & sync"
        description="Check automatic saving, private backup and offline status."
        onPress={() => navigation.navigate('SaveAndSync')}
      />
      <DeskOption
        eyebrow="THE PROJECT"
        title="About Casebound"
        description="Read the premise, accessibility promise and credits."
        onPress={() => navigation.navigate('About')}
      />

      <View style={styles.journeyNote}>
        <Text style={styles.journeyEyebrow}>BUILT FOR A QUICK JOURNEY</Text>
        <Text style={styles.journeyCopy}>
          Play one-handed, pause at any moment and continue offline. Every
          required puzzle uses reliable touch controls.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tagline: {
    color: colors.textMuted,
    fontSize: 18,
    lineHeight: 27,
    maxWidth: 520,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
  hero: {
    minHeight: 440,
    overflow: 'hidden',
    justifyContent: 'space-between',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: '#7B5A25',
    padding: spacing.lg,
    marginBottom: spacing.xl,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  heroImage: {
    resizeMode: 'cover',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 7, 12, 0.58)',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  heroBadge: {
    color: colors.ink,
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  heroStatus: {
    color: '#E1E6EF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  heroCopy: {
    marginTop: 170,
  },
  heroKicker: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '900',
    letterSpacing: -0.7,
    maxWidth: 500,
    marginTop: spacing.xs,
  },
  heroDescription: {
    color: '#D7DCE6',
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 500,
    marginTop: spacing.sm,
  },
  playButton: {
    marginTop: spacing.lg,
  },
  deskHeading: {
    marginBottom: spacing.md,
  },
  deskHeadingEyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  deskHeadingCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  deskOption: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  deskOptionPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  deskOptionCopy: {
    flex: 1,
  },
  deskOptionEyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  deskOptionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
    marginTop: 3,
  },
  deskOptionDescription: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  deskOptionArrow: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#6B5127',
    backgroundColor: colors.accentSoft,
  },
  deskOptionArrowText: {
    color: colors.accent,
    fontSize: 27,
    lineHeight: 29,
    fontWeight: '700',
    marginTop: -2,
  },
  journeyNote: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  journeyEyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  journeyCopy: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
});
