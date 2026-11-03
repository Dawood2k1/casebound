/**
 * Module: src/courtroom/components/CourtroomSfx.js
 *
 * Loads local sound effects and exposes the persisted sound preference to courtroom phases.
 * Playback errors are swallowed because audio feedback must not interrupt the case.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  setAudioModeAsync,
  useAudioPlayer,
} from 'expo-audio';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const SFX_SETTING_KEY = '@casebound/settings/sfx/v1';

const soundSources = {
  clue: require('../../../assets/courtroom/sfx/clue.wav'),
  error: require('../../../assets/courtroom/sfx/error.wav'),
  impact: require('../../../assets/courtroom/sfx/impact.wav'),
  inspect: require('../../../assets/courtroom/sfx/inspect.wav'),
  paper: require('../../../assets/courtroom/sfx/paper.wav'),
  reveal: require('../../../assets/courtroom/sfx/reveal.wav'),
  solve: require('../../../assets/courtroom/sfx/solve.wav'),
  tick: require('../../../assets/courtroom/sfx/tick.wav'),
};

const CourtroomSfxContext = createContext(null);
let audioSessionPromise = null;

function prepareAudioSession() {
  if (!audioSessionPromise) {
    audioSessionPromise = setAudioModeAsync({
      allowsRecording: false,
      interruptionMode: 'mixWithOthers',
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).catch((error) => {
      audioSessionPromise = null;
      throw error;
    });
  }

  return audioSessionPromise;
}

function replay(player) {
  prepareAudioSession()
    .then(() => player.seekTo(0))
    .then(() => player.play())
    .catch(() => {});
}

export function CourtroomSfxProvider({ children }) {
  const [enabled, setEnabled] = useState(true);
  const cluePlayer = useAudioPlayer(soundSources.clue, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const errorPlayer = useAudioPlayer(soundSources.error, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const impactPlayer = useAudioPlayer(soundSources.impact, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const inspectPlayer = useAudioPlayer(soundSources.inspect, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const paperPlayer = useAudioPlayer(soundSources.paper, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const revealPlayer = useAudioPlayer(soundSources.reveal, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const solvePlayer = useAudioPlayer(soundSources.solve, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });
  const tickPlayer = useAudioPlayer(soundSources.tick, {
    downloadFirst: true,
    keepAudioSessionActive: true,
  });

  const players = useMemo(
    () => ({
      clue: cluePlayer,
      error: errorPlayer,
      impact: impactPlayer,
      inspect: inspectPlayer,
      paper: paperPlayer,
      reveal: revealPlayer,
      solve: solvePlayer,
      tick: tickPlayer,
    }),
    [
      cluePlayer,
      errorPlayer,
      impactPlayer,
      inspectPlayer,
      paperPlayer,
      revealPlayer,
      solvePlayer,
      tickPlayer,
    ],
  );

  useEffect(() => {
    prepareAudioSession().catch(() => {});
    AsyncStorage.getItem(SFX_SETTING_KEY)
      .then((value) => {
        if (value !== null) setEnabled(value === 'on');
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    cluePlayer.volume = 0.72;
    errorPlayer.volume = 0.68;
    impactPlayer.volume = 0.78;
    inspectPlayer.volume = 0.48;
    paperPlayer.volume = 0.42;
    revealPlayer.volume = 0.76;
    solvePlayer.volume = 0.7;
    tickPlayer.volume = 0.42;
  }, [
    cluePlayer,
    errorPlayer,
    impactPlayer,
    inspectPlayer,
    paperPlayer,
    revealPlayer,
    solvePlayer,
    tickPlayer,
  ]);

  const play = useCallback(
    (soundName) => {
      if (!enabled) return;
      const player = players[soundName];
      if (player) replay(player);
    },
    [enabled, players],
  );

  const toggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    AsyncStorage.setItem(SFX_SETTING_KEY, next ? 'on' : 'off').catch(
      () => {},
    );
    if (next) replay(tickPlayer);
  }, [enabled, tickPlayer]);

  const value = useMemo(
    () => ({ enabled, play, toggle }),
    [enabled, play, toggle],
  );

  return (
    <CourtroomSfxContext.Provider value={value}>
      {children}
    </CourtroomSfxContext.Provider>
  );
}

export function useCourtroomSfx() {
  const context = useContext(CourtroomSfxContext);
  if (!context) {
    throw new Error(
      'useCourtroomSfx must be used inside CourtroomSfxProvider',
    );
  }
  return context;
}
