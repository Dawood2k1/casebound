/**
 * Module: src/courtroom/CourtroomCaseScreen.js
 *
 * Orchestrates case registration, session restoration and phase routing.
 * Playable phase implementations stay in dedicated modules so this screen remains a thin boundary.
 */
import { ActivityIndicator, Text } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CaseButton,
  InfoPanel,
  courtroomColors,
} from './components/CourtroomUI';
import { CourtroomSfxProvider } from './components/CourtroomSfx';
import { CourtroomFeedbackProvider } from './components/CourtroomFeedback';
import { CounselAssistanceProvider } from './components/CounselAssistance';
import { styles } from './courtroomCaseStyles';
import {
  DEFAULT_CASE_ID,
  getCaseRegistration,
} from './cases/caseRegistry';
import { getCurrentCourtroomNode } from './engine';
import { createCaseSeed, useCaseSession } from './useCaseSession';
import {
  BriefingPhase,
  PuzzlePhase,
  ScenePhase,
} from './CourtroomInvestigationPhases';
import {
  ClaimChallenged,
  ReasoningClaimChallenged,
  StrategyPhase,
  TestimonyPhase,
} from './CourtroomTrialPhases';
import {
  ArgumentPhase,
  VerdictPhase,
} from './CourtroomArgumentPhases';

function LoadingCase() {
  return (
    <SafeAreaView style={styles.loading}>
      <ActivityIndicator color={courtroomColors.amber} size="large" />
      <Text style={styles.loadingText}>Restoring counsel’s case file…</Text>
    </SafeAreaView>
  );
}

function CasePhaseRenderer({
  caseAssets,
  caseDefinition,
  node,
  progress,
  setProgress,
  setClaimResult,
  onExit,
  onReplay,
  onNewVariation,
}) {
  switch (node.type) {
    case 'narrative':
      return (
        <BriefingPhase
          caseDefinition={caseDefinition}
          caseAssets={caseAssets}
          progress={progress}
          setProgress={setProgress}
          onExit={onExit}
        />
      );
    case 'visualScene':
      return (
        <ScenePhase
          caseDefinition={caseDefinition}
          key={node.id}
          caseAssets={caseAssets}
          progress={progress}
          setProgress={setProgress}
          onExit={onExit}
        />
      );
    case 'evidencePuzzle':
      return (
        <PuzzlePhase
          caseDefinition={caseDefinition}
          key={node.id}
          caseAssets={caseAssets}
          progress={progress}
          setProgress={setProgress}
          onExit={onExit}
        />
      );
    case 'resourceDecision':
      return (
        <StrategyPhase
          caseDefinition={caseDefinition}
          progress={progress}
          setProgress={setProgress}
          onExit={onExit}
        />
      );
    case 'testimony':
      return (
        <TestimonyPhase
          caseDefinition={caseDefinition}
          key={node.id}
          caseAssets={caseAssets}
          progress={progress}
          setProgress={setProgress}
          setClaimResult={setClaimResult}
          onExit={onExit}
        />
      );
    case 'argument':
      return (
        <ArgumentPhase
          caseDefinition={caseDefinition}
          caseAssets={caseAssets}
          progress={progress}
          setProgress={setProgress}
          onExit={onExit}
        />
      );
    case 'verdict':
      return (
        <VerdictPhase
          caseDefinition={caseDefinition}
          progress={progress}
          onExit={onExit}
          onReplay={onReplay}
          onNewVariation={onNewVariation}
        />
      );
    default:
      return null;
  }
}

function returnToCaseLibrary(navigation, route) {
  if (route.params?.openedFromCaseLibrary && navigation.canGoBack()) {
    navigation.goBack();
    return;
  }
  navigation.replace('CaseLibrary');
}

function RegisteredCaseContent({ navigation, registration, route }) {
  const caseDefinition = registration.definition;
  const session = useCaseSession({
    caseDefinition,
    storageKey: registration.storageKey,
    requestedSeed: route.params?.seed,
  });
  const [claimResult, setClaimResult] = useState(null);

  if (!session.hydrated) return <LoadingCase />;

  const progress = session.progress;
  const node = getCurrentCourtroomNode(caseDefinition, progress);
  const onExit = () => returnToCaseLibrary(navigation, route);

  if (claimResult) {
    if (claimResult.mode === 'reasoning') {
      return (
        <ReasoningClaimChallenged
          result={claimResult}
          onContinue={() => setClaimResult(null)}
          onExit={onExit}
        />
      );
    }

    return (
      <ClaimChallenged
        result={claimResult}
        onContinue={() => setClaimResult(null)}
        onExit={onExit}
      />
    );
  }

  if (!node) {
    return (
      <SafeAreaView style={styles.loading}>
        <InfoPanel tone="danger" title="Case file unavailable">
          This saved node no longer exists. Start a new variation to recover.
        </InfoPanel>
        <CaseButton
          label="Start new variation"
          onPress={() => session.restart(createCaseSeed())}
        />
      </SafeAreaView>
    );
  }

  return (
    <CounselAssistanceProvider
      caseDefinition={caseDefinition}
      nodeId={node.id}
      progress={progress}
      setProgress={session.setProgress}
    >
      <CasePhaseRenderer
        caseAssets={registration.assets}
        caseDefinition={caseDefinition}
        node={node}
        progress={progress}
        setProgress={session.setProgress}
        setClaimResult={setClaimResult}
        onExit={onExit}
        onReplay={() => {
          setClaimResult(null);
          session.restart(progress.seed);
        }}
        onNewVariation={() => {
          setClaimResult(null);
          session.restart(createCaseSeed());
        }}
      />
    </CounselAssistanceProvider>
  );
}

function CourtroomCaseContent({ navigation, route }) {
  const requestedCaseId = route.params?.caseId ?? DEFAULT_CASE_ID;
  const registration = getCaseRegistration(requestedCaseId);

  if (!registration) {
    return (
      <SafeAreaView style={styles.loading}>
        <InfoPanel tone="danger" title="Case file unavailable">
          This case is not registered on this device.
        </InfoPanel>
        <CaseButton
          label="Return to case library"
          onPress={() => returnToCaseLibrary(navigation, route)}
        />
      </SafeAreaView>
    );
  }

  return (
    <RegisteredCaseContent
      key={registration.id}
      navigation={navigation}
      registration={registration}
      route={route}
    />
  );
}

export function CourtroomCaseScreen(props) {
  return (
    <CourtroomFeedbackProvider>
      <CourtroomSfxProvider>
        <CourtroomCaseContent {...props} />
      </CourtroomSfxProvider>
    </CourtroomFeedbackProvider>
  );
}
