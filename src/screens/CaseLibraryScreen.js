/**
 * Module: src/screens/CaseLibraryScreen.js
 *
 * Lists playable case registrations and launches the selected generic case route.
 * Difficulty, duration and variation counts are read from case definitions rather than duplicated UI data.
 */
import { ImageBackground, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { getPlayableCaseRegistrations } from '../courtroom/cases/caseRegistry';
import { colors, radii, shadows, spacing } from '../theme';

const sharedMechanics = ['OBSERVE', 'CONNECT', 'CHALLENGE'];

function getPreviewAsset(registration) {
  const { assets, definition } = registration;
  const briefing =
    definition.briefingPresentation?.find(
      (presentation) => presentation.nodeId === definition.startNodeId,
    ) ?? definition.briefingPresentation?.[0];

  return assets[briefing?.backgroundAssetId];
}

function PlayableCasePanel({ navigation, position, registration }) {
  const { definition, id } = registration;
  const caseNumber = String(position).padStart(2, '0');
  const scenarioCount = definition.scenarioPackages?.length ?? 1;

  return (
    <View style={styles.caseCard}>
      <ImageBackground
        accessibilityIgnoresInvertColors
        source={getPreviewAsset(registration)}
        style={styles.caseArtwork}
        imageStyle={styles.caseArtworkImage}
      >
        <View style={styles.caseShade} />
        <View style={styles.caseCardTop}>
          <Text style={styles.caseBadge}>PLAYABLE CASE</Text>
          <Text style={styles.caseNumber}>CASE {caseNumber}</Text>
        </View>

        <View style={styles.caseCopy}>
          <Text style={styles.caseTitle}>{definition.title}</Text>
          <Text style={styles.caseSubtitle}>{definition.subtitle}</Text>
          <Text style={styles.caseDescription}>{definition.description}</Text>

          <View style={styles.caseFacts}>
            <Text style={styles.caseFact}>{definition.difficulty}</Text>
            <Text style={styles.factDot}>•</Text>
            <Text style={styles.caseFact}>
              {definition.durationMinutes} MIN
            </Text>
            <Text style={styles.factDot}>•</Text>
            <Text style={styles.caseFact}>
              {scenarioCount} HIDDEN PATH{scenarioCount === 1 ? '' : 'S'}
            </Text>
          </View>

          <View style={styles.mechanics}>
            {sharedMechanics.map((mechanic, index) => (
              <View key={mechanic} style={styles.mechanicPair}>
                {index > 0 ? <Text style={styles.mechanicDot}>•</Text> : null}
                <Text style={styles.mechanic}>{mechanic}</Text>
              </View>
            ))}
          </View>

          <PrimaryButton
            accessibilityHint={`Open ${definition.title}`}
            label={`Open case ${caseNumber}`}
            onPress={() =>
              navigation.navigate('CourtroomCase', {
                caseId: id,
                openedFromCaseLibrary: true,
              })
            }
            style={styles.caseButton}
          />
        </View>
      </ImageBackground>
    </View>
  );
}

export function CaseLibraryScreen({ navigation }) {
  const playableCases = getPlayableCaseRegistrations();

  return (
    <Screen eyebrow="Court registry" title="Choose your case">
      <Text style={styles.introduction}>
        Pick the quick trial first, or take on the longer theatre case.
        Existing cases resume automatically.
      </Text>

      <View style={styles.libraryRule}>
        <Text style={styles.libraryRuleTitle}>DIFFICULTY MEANS MORE REASONING</Text>
        <Text style={styles.libraryRuleCopy}>
          Longer cases add locations, witnesses and cross-location connections—not
          a harsher interface.
        </Text>
      </View>

      {playableCases.map((registration, index) => (
        <PlayableCasePanel
          key={registration.id}
          navigation={navigation}
          position={index + 1}
          registration={registration}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  introduction: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
  },
  libraryRule: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  libraryRuleTitle: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  libraryRuleCopy: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  caseCard: {
    minHeight: 470,
    overflow: 'hidden',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: '#7B5A25',
    backgroundColor: '#101722',
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  caseArtwork: {
    flex: 1,
    minHeight: 470,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  caseArtworkImage: {
    resizeMode: 'cover',
  },
  caseShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 8, 14, 0.55)',
  },
  caseCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  caseBadge: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  caseNumber: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  caseCopy: {
    marginTop: 160,
  },
  caseTitle: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  caseSubtitle: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 3,
  },
  caseDescription: {
    color: '#D4D9E4',
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  caseFacts: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: spacing.md,
  },
  caseFact: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  factDot: {
    color: colors.textMuted,
    fontSize: 10,
  },
  mechanics: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: spacing.md,
  },
  mechanicPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  mechanic: {
    color: '#D4D9E4',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  mechanicDot: {
    color: colors.accent,
    fontSize: 11,
  },
  caseButton: {
    marginTop: spacing.md,
  },
});
