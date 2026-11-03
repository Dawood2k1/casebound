/**
 * Deterministic device boundaries for QA1. The player, case definitions, engine,
 * navigation decisions and save hook remain real. No network or device storage
 * is touched; native sound/haptics are spies, not claims of hardware testing.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCaseboundCloud as readMockCloud } from '../../src/cloud/CaseboundCloud';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('../../src/cloud/CaseboundCloud', () => {
  const cloud = {
    configured: false,
    queueProgress: jest.fn(),
    restoreProgress: jest.fn(),
    recordVerdict: jest.fn(),
    getVerdictStatistics: jest.fn(),
  };
  return { useCaseboundCloud: () => cloud };
});

jest.mock('../../src/courtroom/components/CourtroomFeedback', () => {
  const React = require('react');
  const { View } = require('react-native');
  const feedback = { motionEnabled: false, emit: jest.fn() };
  return {
    CourtroomFeedbackProvider: ({ children }) => children,
    FeedbackToggle: () => null,
    MotionReveal: ({ children, style }) =>
      React.createElement(View, { style }, children),
    hapticImpact: jest.fn(),
    hapticSuccess: jest.fn(),
    hapticError: jest.fn(),
    hapticSelection: jest.fn(),
    useCourtroomFeedback: () => feedback,
  };
});

jest.mock('../../src/courtroom/components/CourtroomSfx', () => {
  const sfx = { enabled: true, play: jest.fn(), toggle: jest.fn() };
  return {
    CourtroomSfxProvider: ({ children }) => children,
    useCourtroomSfx: () => sfx,
  };
});

export const storage = new Map();
export const cloud = readMockCloud();

export function resetBoundaries() {
  storage.clear();
  AsyncStorage.getItem.mockReset().mockImplementation(async (key) =>
    storage.get(key) ?? null,
  );
  AsyncStorage.setItem.mockReset().mockImplementation(async (key, value) => {
    storage.set(key, value);
  });
  AsyncStorage.removeItem.mockReset().mockImplementation(async (key) => {
    storage.delete(key);
  });
  cloud.configured = false;
  for (const method of Object.values(cloud)) {
    if (jest.isMockFunction(method)) method.mockReset().mockResolvedValue(null);
  }
}

// Resolve a storage/network operation at an exact point in a test, without sleeps.
export function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
