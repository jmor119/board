import { expect, it } from 'vitest';
import { networkDecision } from '../e2e/network-policy';

it.each([
  ['http://127.0.0.1:4173/', 'GET', 'allow'],
  ['http://127.0.0.1:8080/google.firestore.v1.Firestore/Write/channel', 'POST', 'allow'],
  [
    'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',
    'POST',
    'allow',
  ],
  ['https://www.google.com/images/cleardot.gif?zx=probe', 'GET', 'abort-optional'],
  ['https://fonts.googleapis.com/css2?family=DM+Sans', 'GET', 'abort-optional'],
  ['https://apis.google.com/js/api.js', 'GET', 'abort-unexpected'],
  ['https://firestore.googleapis.com/v1/projects/board-4500b', 'POST', 'abort-unexpected'],
  ['https://www.google.com/images/cleardot.gif', 'POST', 'abort-unexpected'],
  ['https://www.google.com.evil.invalid/images/cleardot.gif', 'GET', 'abort-unexpected'],
  ['http://127.0.0.1:9999/', 'GET', 'abort-unexpected'],
])('%s (%s) is %s', (url, method, decision) => {
  expect(networkDecision(url, method)).toBe(decision);
});
