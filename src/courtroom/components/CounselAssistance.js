/**
 * Module: src/courtroom/components/CounselAssistance.js
 *
 * Presents optional progressive counsel leads inside the shared case shell.
 * The component is case-agnostic: titles, availability, wording and penalties all come from case data.
 */
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';

import {
  getAvailableCounselHints,
  getCounselAssistancePenalty,
  getNextCounselHintLevel,
  getRevealedCounselHintLevels,
  revealNextCounselHint,
} from '../interactions/counselAssistance';
import { hapticImpact } from './CourtroomFeedback';
import { useCourtroomSfx } from './CourtroomSfx';

const colors = {
  panel: '#101826',
  raised: '#172236',
  border: '#2B3A52',
  text: '#F4EEDF',
  muted: '#9AA9BE',
  amber: '#F4B84A',
  amberSoft: '#3C2B12',
  teal: '#5FD5C4',
};

const CounselAssistanceContext = createContext(null);

export function CounselAssistanceProvider({
  caseDefinition,
  nodeId,
  progress,
  setProgress,
  children,
}) {
  const value = useMemo(
    () => ({ caseDefinition, nodeId, progress, setProgress }),
    [caseDefinition, nodeId, progress, setProgress],
  );

  return (
    <CounselAssistanceContext.Provider value={value}>
      {children}
    </CounselAssistanceContext.Provider>
  );
}

function penaltyLabel(level) {
  return level.rankPenalty === 0
    ? 'FREE NUDGE'
    : `UP TO -${level.rankPenalty} RANK`;
}

function CounselHintCard({ hint, progress, onReveal }) {
  const revealedLevels = getRevealedCounselHintLevels(hint, progress);
  const nextLevel = getNextCounselHintLevel(hint, progress);
  const latestLevel = revealedLevels[revealedLevels.length - 1] ?? null;

  return (
    <View style={styles.hintCard}>
      <View style={styles.hintHeadingRow}>
        <View style={styles.hintNumber}>
          <Text style={styles.hintNumberText}>{revealedLevels.length + 1}</Text>
        </View>
        <View style={styles.hintHeadingCopy}>
          <Text style={styles.hintTitle}>
            {hint.title ?? 'Current line of inquiry'}
          </Text>
          <Text style={styles.hintProgress}>
            {revealedLevels.length} / {hint.levels.length} LEADS OPENED
          </Text>
        </View>
      </View>

      {latestLevel ? (
        <View
          accessibilityLiveRegion="polite"
          style={styles.revealedLead}
        >
          <Text style={styles.revealedLeadLabel}>COUNSEL’S LEAD</Text>
          <Text style={styles.revealedLeadText}>{latestLevel.text}</Text>
        </View>
      ) : (
        <Text style={styles.unrevealedText}>
          Open only if you want a nudge. Your evidence and solution remain unchanged.
        </Text>
      )}

      {nextLevel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Reveal next counsel lead for ${hint.title ?? hint.id}. ${penaltyLabel(nextLevel)}`}
          onPress={() => onReveal(hint.id)}
          style={({ pressed }) => [
            styles.revealButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.revealButtonText}>
            {revealedLevels.length === 0 ? 'Reveal a lead' : 'Escalate this lead'}
          </Text>
          <Text style={styles.revealCost}>{penaltyLabel(nextLevel)}</Text>
        </Pressable>
      ) : (
        <Text style={styles.allRevealed}>FULL COUNSEL GUIDANCE OPENED</Text>
      )}
    </View>
  );
}

export function CounselAssistance() {
  const context = useContext(CounselAssistanceContext);
  const { play } = useCourtroomSfx();
  const [expanded, setExpanded] = useState(false);

  if (!context) return null;

  const {
    caseDefinition,
    nodeId,
    progress,
    setProgress,
  } = context;
  const hints = getAvailableCounselHints(caseDefinition, progress, nodeId);
  if (hints.length === 0) return null;

  const totalPenalty = getCounselAssistancePenalty(
    caseDefinition,
    progress,
  );
  const reveal = (hintId) => {
    setProgress((current) =>
      revealNextCounselHint(
        caseDefinition,
        current,
        nodeId,
        hintId,
      ).progress,
    );
    play('reveal');
    hapticImpact('light');
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Close' : 'Open'} optional counsel assistance`}
        accessibilityState={{ expanded }}
        onPress={() => {
          setExpanded((current) => !current);
          play('paper');
          hapticImpact('light');
        }}
        style={({ pressed }) => [
          styles.toggle,
          expanded && styles.toggleExpanded,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.toggleIcon}>
          <Text style={styles.toggleIconText}>?</Text>
        </View>
        <View style={styles.toggleCopy}>
          <Text style={styles.kicker}>COUNSEL ASSIST</Text>
          <Text style={styles.toggleText}>
            {expanded ? 'Close optional leads' : 'Need a lead? Open only if you choose.'}
          </Text>
        </View>
        <View style={styles.toggleStatus}>
          <Text style={styles.toggleStatusText}>
            {totalPenalty > 0 ? `-${totalPenalty}` : 'OPT'}
          </Text>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.drawer}>
          <View style={styles.drawerIntroRow}>
            <Text style={styles.drawerIntro}>PROGRESSIVE LEADS</Text>
            <Text style={styles.drawerScore}>
              {totalPenalty > 0
                ? `${totalPenalty} rank points used`
                : 'No rank cost yet'}
            </Text>
          </View>
          {hints.map((hint) => (
            <CounselHintCard
              key={hint.id}
              hint={hint}
              progress={progress}
              onReveal={reveal}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  toggle: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  toggleExpanded: {
    borderColor: '#6C5126',
    backgroundColor: colors.amberSoft,
  },
  toggleIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amber,
  },
  toggleIconText: {
    color: '#1A1206',
    fontSize: 20,
    fontWeight: '900',
  },
  toggleCopy: {
    flex: 1,
  },
  kicker: {
    color: colors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  toggleText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  toggleStatus: {
    minWidth: 42,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#6C5126',
  },
  toggleStatusText: {
    color: colors.amber,
    fontSize: 10,
    fontWeight: '900',
  },
  drawer: {
    gap: 10,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#6C5126',
    backgroundColor: '#0C121D',
    padding: 12,
  },
  drawerIntroRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
  },
  drawerIntro: {
    color: colors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  drawerScore: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  hintCard: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.raised,
    padding: 12,
  },
  hintHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hintNumber: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  hintNumberText: {
    color: colors.amber,
    fontSize: 13,
    fontWeight: '900',
  },
  hintHeadingCopy: {
    flex: 1,
  },
  hintTitle: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '900',
  },
  hintProgress: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  unrevealedText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 11,
  },
  revealedLead: {
    borderLeftWidth: 3,
    borderLeftColor: colors.teal,
    backgroundColor: '#102724',
    padding: 11,
    marginTop: 11,
  },
  revealedLeadLabel: {
    color: colors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  revealedLeadText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    marginTop: 4,
  },
  revealButton: {
    minHeight: 48,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#6C5126',
    backgroundColor: colors.amberSoft,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginTop: 11,
  },
  revealButtonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  revealCost: {
    color: colors.amber,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  allRevealed: {
    color: colors.teal,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 12,
  },
  pressed: {
    opacity: 0.76,
  },
});
