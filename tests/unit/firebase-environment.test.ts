import { describe, it, expect } from 'vitest';
import { firebaseEnvironment } from '../../src/firebase-environment';

describe('Firebase test isolation', () => {
  it.each(['production', 'development', 'staging'])('keeps normal %s configuration', (mode) => {
    expect(firebaseEnvironment(mode, 'board.fiercespeed.nz')).toBeNull();
  });

  it.each(['localhost', '127.0.0.1', '[::1]'])('uses the demo project on %s', (host) => {
    expect(firebaseEnvironment('e2e', host)?.projectId).toBe('demo-board');
  });

  it.each(['board.fiercespeed.nz', 'localhost.example.com', '192.168.1.1'])(
    'rejects E2E mode on %s',
    (host) => {
      expect(() => firebaseEnvironment('e2e', host)).toThrow('restricted to localhost');
    },
  );
});
