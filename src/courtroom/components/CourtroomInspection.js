/**
 * Module: src/courtroom/components/CourtroomInspection.js
 *
 * Displays a focused, zoomed inspection and its case-defined evidence interaction.
 * The modal owns presentation only; completion is reported to the generic engine callback.
 */
import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CaseButton,
  SectionLabel,
  courtroomColors,
} from './CourtroomUI';
import { useCourtroomSfx } from './CourtroomSfx';
import { MotionReveal } from './CourtroomFeedback';
import { ReasoningEvidenceInteraction } from './ReasoningEvidenceInteraction';

function TerminalArtifact({ definition }) {
  return (
    <View style={styles.terminalArtifact}>
      <View style={styles.artifactTopRow}>
        <Text style={styles.terminalTitle}>{definition.title}</Text>
        <Text style={styles.terminalLive}>{definition.status}</Text>
      </View>
      {definition.rows.map((row) => (
        <View
          key={`${row.time}-${row.code}`}
          style={[styles.logRow, row.highlighted && styles.logRowFocus]}
        >
          <Text style={row.highlighted ? styles.logTimeFocus : styles.logTime}>
            {row.time}
          </Text>
          <Text style={row.highlighted ? styles.logCodeFocus : styles.logCode}>
            {row.code}
          </Text>
          <Text style={row.highlighted ? styles.logStateFocus : styles.logState}>
            {row.state}
          </Text>
        </View>
      ))}
      <Text style={styles.artifactFootnote}>
        {definition.footnote}
      </Text>
    </View>
  );
}

function ReportArtifact({ definition }) {
  return (
    <View style={styles.paperArtifact}>
      <Text style={styles.paperStamp}>{definition.stamp}</Text>
      <Text style={styles.paperTitle}>{definition.title}</Text>
      <View style={styles.paperRule} />
      {definition.fields.map((field) => (
        <View key={field.label} style={styles.paperDataRow}>
          <Text style={styles.paperLabel}>{field.label}</Text>
          <Text style={styles.paperValue}>{field.value}</Text>
        </View>
      ))}
      <Text style={styles.paperNote}>{definition.note}</Text>
    </View>
  );
}

function RelayArtifact({ definition }) {
  return (
    <View style={styles.relayArtifact}>
      <Text style={styles.relayTitle}>{definition.title}</Text>
      <View style={styles.relayGraph}>
        <View style={styles.relayGraphLine} />
        <View style={styles.relayDrop} />
        <View style={styles.relayLowLine} />
      </View>
      <View style={styles.relayTimes}>
        {definition.times.map((time) => (
          <Text
            key={time.text}
            style={time.highlighted ? styles.relayTimeAlert : styles.relayTime}
          >
            {time.text}
          </Text>
        ))}
      </View>
    </View>
  );
}

function BadgeArtifact({ definition }) {
  return (
    <View style={styles.badgeArtifact}>
      <View style={styles.badgeCut}>
        <Text style={styles.badgeCourt}>{definition.issuer}</Text>
        <Text style={styles.badgeCode}>{definition.code}</Text>
        <View style={styles.badgeStripe} />
      </View>
      <View style={styles.badgeCrack} />
      <Text style={styles.badgeCaption}>{definition.caption}</Text>
    </View>
  );
}

function SealPhotoArtifact({ definition }) {
  return (
    <View style={styles.photoArtifact}>
      <View style={styles.photoInner}>
        <View style={styles.sealCircle}>
          <Text style={styles.sealMark}>{definition.mark}</Text>
        </View>
        <Text style={styles.sealDirection}>{definition.direction}</Text>
      </View>
      <Text style={styles.photoCaption}>{definition.caption}</Text>
    </View>
  );
}

function FibreArtifact({ definition }) {
  return (
    <View style={styles.fibreArtifact}>
      <View style={styles.magnifier}>
        <View style={styles.fibreLineOne} />
        <View style={styles.fibreLineTwo} />
        <View style={styles.fibreTear} />
      </View>
      <View style={styles.fibreCopy}>
        <Text style={styles.fibreTitle}>{definition.title}</Text>
        <Text style={styles.fibreText}>{definition.details.join('\n')}</Text>
      </View>
    </View>
  );
}

function ClueArtifact({ definition }) {
  switch (definition.kind) {
    case 'terminal':
      return <TerminalArtifact definition={definition} />;
    case 'report':
      return <ReportArtifact definition={definition} />;
    case 'relay':
      return <RelayArtifact definition={definition} />;
    case 'badge':
      return <BadgeArtifact definition={definition} />;
    case 'seal-photo':
      return <SealPhotoArtifact definition={definition} />;
    case 'fibre':
      return <FibreArtifact definition={definition} />;
    default:
      return null;
  }
}

function ZoomedRoomImage({ focus, label, source }) {
  const [width, setWidth] = useState(1);
  const height = 238;
  const imageWidth = width * focus.zoom;
  const imageHeight = imageWidth * 1.5;
  const left = width / 2 - focus.x * imageWidth;
  const top = height / 2 - focus.y * imageHeight;

  return (
    <View
      accessibilityLabel={`Close view of ${label}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.zoomFrame, { height }]}
    >
      <Image
        accessibilityIgnoresInvertColors
        source={source}
        style={{
          position: 'absolute',
          width: imageWidth,
          height: imageHeight,
          left,
          top,
        }}
      />
      <View style={styles.zoomShade} />
      <View style={styles.focusCorners}>
        <View style={[styles.focusCorner, styles.focusCornerTopLeft]} />
        <View style={[styles.focusCorner, styles.focusCornerTopRight]} />
        <View style={[styles.focusCorner, styles.focusCornerBottomLeft]} />
        <View style={[styles.focusCorner, styles.focusCornerBottomRight]} />
      </View>
      <Text style={styles.zoomLabel}>{label.toUpperCase()}</Text>
    </View>
  );
}

export function CourtroomInspection({
  object,
  evidence,
  inspection,
  sceneImage,
  reasoningEvidence,
  visible,
  onClose,
  onCompleteReasoning,
  onFile,
}) {
  const [analysed, setAnalysed] = useState(false);
  const { play } = useCourtroomSfx();

  useEffect(() => {
    setAnalysed(false);
  }, [object?.id]);

  if (!object || !evidence || !inspection) return null;

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent={false}
      visible={visible}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.modalTopBar}>
          <View style={styles.modalHeading}>
            <Text style={styles.modalKicker}>
              {reasoningEvidence
                ? 'EVIDENCE EXAMINATION'
                : 'OBJECT INSPECTION'}
            </Text>
            <Text style={styles.modalTitle}>{object.label}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Return to scene"
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.closeButtonText}>×</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.modalContent}
          showsVerticalScrollIndicator={false}
        >
          <MotionReveal
            triggerKey={object.id}
            variant="pop"
          >
            <ZoomedRoomImage
              focus={inspection.focus}
              label={inspection.roomLabel}
              source={sceneImage}
            />
          </MotionReveal>

          {reasoningEvidence ? (
            <>
              <ClueArtifact definition={inspection.artifact} />
              <ReasoningEvidenceInteraction
                evidenceItem={reasoningEvidence}
                onComplete={onCompleteReasoning}
              />
            </>
          ) : (
            <>
              <View style={styles.observationCard}>
                <SectionLabel>What you are looking at</SectionLabel>
                <Text style={styles.observationText}>{inspection.observe}</Text>
              </View>

              <ClueArtifact definition={inspection.artifact} />

              {!analysed ? (
                <>
                  <Text style={styles.readHint}>
                    Read the object, then work out what it changes.
                  </Text>
                  <CaseButton
                    label="Analyse what this means"
                    onPress={() => {
                      play('tick');
                      setAnalysed(true);
                    }}
                  />
                </>
              ) : (
                <MotionReveal
                  triggerKey={`${object.id}:analysed`}
                  variant="pop"
                >
                  <View style={styles.thoughtBubble}>
                    <View style={styles.thoughtAvatar}>
                      <Text style={styles.thoughtAvatarText}>YOU</Text>
                    </View>
                    <View style={styles.thoughtCopy}>
                      <Text style={styles.thoughtLabel}>LAWYER’S THOUGHT</Text>
                      <Text style={styles.thoughtText}>
                        “{inspection.thought}”
                      </Text>
                    </View>
                  </View>

                  <View style={styles.clueFound}>
                    <Text style={styles.clueFoundKicker}>
                      CLUE UNDERSTOOD
                    </Text>
                    <Text style={styles.clueFoundTitle}>{evidence.title}</Text>
                    <Text style={styles.clueFoundText}>
                      {evidence.summary}
                    </Text>
                  </View>

                  <CaseButton
                    label="Add this clue to the case"
                    onPress={onFile}
                  />
                </MotionReveal>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: courtroomColors.background,
  },
  modalTopBar: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: courtroomColors.border,
    paddingHorizontal: 20,
  },
  modalHeading: {
    flex: 1,
    minWidth: 0,
  },
  modalKicker: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  modalTitle: {
    color: courtroomColors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },
  closeButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: courtroomColors.border,
    backgroundColor: courtroomColors.panel,
  },
  closeButtonText: {
    color: courtroomColors.text,
    fontSize: 25,
    lineHeight: 28,
  },
  modalContent: {
    padding: 20,
    paddingBottom: 42,
  },
  zoomFrame: {
    overflow: 'hidden',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#4B617C',
    backgroundColor: courtroomColors.panel,
  },
  zoomShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 7, 14, 0.14)',
  },
  focusCorners: {
    position: 'absolute',
    left: '31%',
    top: '22%',
    width: '38%',
    height: '48%',
  },
  focusCorner: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: courtroomColors.amber,
  },
  focusCornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  focusCornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  focusCornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  focusCornerBottomRight: {
    right: 0,
    bottom: 0,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  zoomLabel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    color: courtroomColors.text,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
    textShadowColor: '#000000',
    textShadowRadius: 5,
  },
  observationCard: {
    borderLeftWidth: 3,
    borderLeftColor: courtroomColors.amber,
    paddingLeft: 13,
    marginVertical: 18,
  },
  observationText: {
    color: courtroomColors.text,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  terminalArtifact: {
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#35516E',
    backgroundColor: '#07131F',
    padding: 14,
    marginBottom: 16,
  },
  artifactTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  terminalTitle: {
    color: courtroomColors.blue,
    flex: 1,
    minWidth: 0,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  terminalLive: {
    color: courtroomColors.teal,
    flexShrink: 0,
    fontSize: 8,
    fontWeight: '900',
  },
  logRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#26384E',
    paddingHorizontal: 8,
  },
  logRowFocus: {
    borderRadius: 9,
    borderBottomWidth: 0,
    backgroundColor: courtroomColors.amber,
  },
  logTime: {
    width: 48,
    color: courtroomColors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  logCode: {
    flex: 1,
    color: courtroomColors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  logState: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '900',
  },
  logTimeFocus: {
    width: 48,
    color: '#211605',
    fontSize: 12,
    fontWeight: '900',
  },
  logCodeFocus: {
    flex: 1,
    color: '#211605',
    fontSize: 14,
    fontWeight: '900',
  },
  logStateFocus: {
    color: '#211605',
    fontSize: 9,
    fontWeight: '900',
  },
  artifactFootnote: {
    color: courtroomColors.muted,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 10,
  },
  paperArtifact: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#B08A51',
    backgroundColor: '#E8D6B1',
    padding: 18,
    marginBottom: 16,
    transform: [{ rotate: '-0.5deg' }],
  },
  paperStamp: {
    alignSelf: 'flex-start',
    color: '#6E1F20',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
    borderWidth: 1,
    borderColor: '#6E1F20',
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  paperTitle: {
    color: '#241B0F',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 11,
  },
  paperRule: {
    height: 2,
    backgroundColor: '#5F4D31',
    marginVertical: 10,
  },
  paperDataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#A8946E',
    paddingVertical: 8,
  },
  paperLabel: {
    color: '#75603D',
    fontSize: 9,
    fontWeight: '900',
  },
  paperValue: {
    color: '#241B0F',
    fontSize: 11,
    fontWeight: '900',
  },
  paperNote: {
    color: '#463A28',
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
    marginTop: 13,
  },
  relayArtifact: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#644026',
    backgroundColor: '#1C120C',
    padding: 15,
    marginBottom: 16,
  },
  relayTitle: {
    color: courtroomColors.amber,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  relayGraph: {
    height: 80,
    marginVertical: 12,
  },
  relayGraphLine: {
    position: 'absolute',
    left: 0,
    top: 15,
    width: '43%',
    height: 4,
    borderRadius: 2,
    backgroundColor: courtroomColors.teal,
  },
  relayDrop: {
    position: 'absolute',
    left: '43%',
    top: 15,
    width: 4,
    height: 48,
    backgroundColor: courtroomColors.danger,
  },
  relayLowLine: {
    position: 'absolute',
    left: '43%',
    right: 0,
    top: 59,
    height: 4,
    borderRadius: 2,
    backgroundColor: courtroomColors.danger,
  },
  relayTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  relayTime: {
    color: courtroomColors.muted,
    fontSize: 8,
    fontWeight: '800',
  },
  relayTimeAlert: {
    color: courtroomColors.danger,
    fontSize: 8,
    fontWeight: '900',
  },
  badgeArtifact: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#35516E',
    backgroundColor: '#101B2A',
    padding: 20,
    marginBottom: 16,
  },
  badgeCut: {
    width: 210,
    height: 122,
    overflow: 'hidden',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#86A2C4',
    backgroundColor: '#D9E4EF',
    padding: 14,
    transform: [{ rotate: '-4deg' }],
  },
  badgeCourt: {
    color: '#32485E',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  badgeCode: {
    color: '#102337',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },
  badgeStripe: {
    height: 18,
    backgroundColor: '#20262D',
    marginHorizontal: -14,
    marginTop: 12,
  },
  badgeCrack: {
    position: 'absolute',
    top: 12,
    width: 4,
    height: 130,
    backgroundColor: courtroomColors.background,
    transform: [{ rotate: '17deg' }],
  },
  badgeCaption: {
    color: courtroomColors.blue,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 16,
  },
  photoArtifact: {
    borderRadius: 5,
    backgroundColor: '#E6DED0',
    padding: 12,
    paddingBottom: 20,
    marginBottom: 16,
    transform: [{ rotate: '1deg' }],
  },
  photoInner: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1714',
  },
  sealCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 7,
    borderColor: '#B9433E',
    backgroundColor: '#5A1E1C',
  },
  sealMark: {
    color: '#E58B73',
    fontSize: 47,
    fontWeight: '900',
  },
  sealDirection: {
    color: '#F0D1C5',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 12,
  },
  photoCaption: {
    color: '#3E3325',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 12,
    textAlign: 'center',
  },
  fibreArtifact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#4B617C',
    backgroundColor: '#101B2A',
    padding: 16,
    marginBottom: 16,
  },
  magnifier: {
    width: 112,
    height: 112,
    overflow: 'hidden',
    borderRadius: 56,
    borderWidth: 4,
    borderColor: '#7395B9',
    backgroundColor: '#E6D8C3',
  },
  fibreLineOne: {
    position: 'absolute',
    left: -8,
    top: 48,
    width: 130,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A92E33',
    transform: [{ rotate: '18deg' }],
  },
  fibreLineTwo: {
    position: 'absolute',
    left: -5,
    top: 58,
    width: 125,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D65550',
    transform: [{ rotate: '12deg' }],
  },
  fibreTear: {
    position: 'absolute',
    left: 69,
    top: 40,
    width: 15,
    height: 28,
    backgroundColor: '#E6D8C3',
    transform: [{ rotate: '22deg' }],
  },
  fibreCopy: {
    flex: 1,
    minWidth: 0,
  },
  fibreTitle: {
    color: courtroomColors.danger,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  fibreText: {
    color: courtroomColors.text,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },
  readHint: {
    color: courtroomColors.muted,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  thoughtBubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#35516E',
    backgroundColor: '#111D2D',
    padding: 15,
    marginBottom: 12,
  },
  thoughtAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: courtroomColors.blue,
  },
  thoughtAvatarText: {
    color: '#07111F',
    fontSize: 9,
    fontWeight: '900',
  },
  thoughtCopy: {
    flex: 1,
    minWidth: 0,
  },
  thoughtLabel: {
    color: courtroomColors.blue,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  thoughtText: {
    color: courtroomColors.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    marginTop: 5,
  },
  clueFound: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#28655F',
    backgroundColor: courtroomColors.tealSoft,
    padding: 15,
    marginBottom: 12,
  },
  clueFoundKicker: {
    color: courtroomColors.teal,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  clueFoundTitle: {
    color: courtroomColors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 5,
  },
  clueFoundText: {
    color: courtroomColors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.72,
  },
});
