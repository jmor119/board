/** E2E mode always uses a disposable demo project and loopback emulators. */
export function firebaseEnvironment(mode: string, hostname: string) {
  if (mode !== 'e2e') return null;
  if (!['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
    throw new Error('E2E mode is restricted to localhost.');
  }
  return {
    apiKey: 'demo-board-api-key',
    authDomain: 'demo-board.firebaseapp.com',
    projectId: 'demo-board',
    appId: 'demo-board-app',
  };
}
