import { beforeEach, expect, it, vi } from 'vitest';
import { getAuth, initializeAuth, connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

vi.mock('firebase/auth', async (original) => ({
  ...(await original<typeof import('firebase/auth')>()),
  getAuth: vi.fn(() => ({ currentUser: null })),
  initializeAuth: vi.fn(() => ({ currentUser: null })),
  connectAuthEmulator: vi.fn(),
}));
vi.mock('firebase/firestore', async (original) => ({
  ...(await original<typeof import('firebase/firestore')>()),
  getFirestore: vi.fn(() => ({})),
  connectFirestoreEmulator: vi.fn(),
}));
vi.mock('firebase/app', async (original) => ({
  ...(await original<typeof import('firebase/app')>()),
  initializeApp: vi.fn(() => ({})),
}));

beforeEach(() => {
  vi.resetModules();
});

it('keeps production Auth defaults and the Board project', async () => {
  vi.stubEnv('MODE', 'production');
  await import('../../src/firebase');
  expect(initializeApp).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'board-4500b' }));
  expect(getAuth).toHaveBeenCalledOnce();
  expect(initializeAuth).not.toHaveBeenCalled();
  expect(connectAuthEmulator).not.toHaveBeenCalled();
  expect(connectFirestoreEmulator).not.toHaveBeenCalled();
});

it('connects both emulators and omits the proactive Google popup resolver', async () => {
  vi.stubEnv('MODE', 'e2e');
  await import('../../src/firebase');
  expect(initializeApp).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'demo-board' }));
  expect(getAuth).not.toHaveBeenCalled();
  expect(initializeAuth).toHaveBeenCalledWith(expect.anything(), {
    persistence: expect.any(Array),
  });
  expect(connectAuthEmulator).toHaveBeenCalledWith(expect.anything(), 'http://127.0.0.1:9099', {
    disableWarnings: true,
  });
  expect(connectFirestoreEmulator).toHaveBeenCalledWith(expect.anything(), '127.0.0.1', 8080);
});

it('cannot call live mail or invitation endpoints in E2E mode', async () => {
  vi.stubEnv('MODE', 'e2e');
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const client = await import('../../src/firebase');
  await expect(client.verifyEmail()).rejects.toThrow('backend emulator suite');
  await expect(client.resetPassword('test@example.invalid')).rejects.toThrow(
    'backend emulator suite',
  );
  await expect(client.teamInvitation('send', 'test-team')).rejects.toThrow(
    'backend emulator suite',
  );
  expect(fetch).not.toHaveBeenCalled();
});
