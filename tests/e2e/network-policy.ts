/** Optional SDK/decoration requests are aborted too, but do not fail a test. */
export function networkDecision(address: string, method: string) {
  const url = new URL(address);
  if (
    ['http://127.0.0.1:4173', 'http://127.0.0.1:8080', 'http://127.0.0.1:9099'].includes(url.origin)
  ) {
    return 'allow';
  }
  const font = ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  // Firestore WebChannel probes connectivity after stream errors (including
  // deliberate permission revocation). This is not an application API call.
  const connectivityProbe =
    url.hostname === 'www.google.com' && url.pathname === '/images/cleardot.gif';
  if (method === 'GET' && (font || connectivityProbe)) return 'abort-optional';
  return 'abort-unexpected';
}
