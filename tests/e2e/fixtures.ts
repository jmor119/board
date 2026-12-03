import { randomUUID } from 'node:crypto';
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { networkDecision } from './network-policy';

type Account = { email: string; password: string; idToken: string };

export const test = base.extend<{
  account: Account;
  guardNetwork: (context: BrowserContext) => Promise<void>;
  networkIsolation: void;
}>({
  guardNetwork: async ({}, use) => {
    const unexpected: string[] = [];
    await use(async (context) => {
      // Leave local streaming requests unintercepted: WebKit cannot reliably
      // replay a routed Firestore request body when its connection is reused.
      await context.route(
        (url) => networkDecision(url.href, 'GET') !== 'allow',
        async (route) => {
          const url = new URL(route.request().url());
          const decision = networkDecision(url.href, route.request().method());
          if (decision === 'abort-unexpected') {
            unexpected.push(`${route.request().method()} ${url.origin}${url.pathname}`);
          }
          await route.abort('blockedbyclient');
        },
      );
    });
    expect(unexpected, 'Unexpected external requests were blocked').toEqual([]);
  },
  networkIsolation: [
    async ({ context, guardNetwork }, use) => {
      await guardNetwork(context);
      await use();
    },
    { auto: true },
  ],
  account: async ({ request }, use) => {
    const email = `board-e2e-${randomUUID()}@example.invalid`;
    const password = 'Local-emulator-only-123!';
    const response = await request.post(
      'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-board-api-key',
      {
        data: { email, password, returnSecureToken: true },
      },
    );
    expect(response.ok()).toBeTruthy();
    const { idToken } = await response.json();
    try {
      await use({ email, password, idToken });
    } finally {
      const deleted = await request.post(
        'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:delete?key=demo-board-api-key',
        { data: { idToken } },
      );
      expect(deleted.ok()).toBeTruthy();
    }
  },
});

export { expect };

export async function signIn(page: Page, account: Account) {
  await page.goto('/login');
  const dialog = page.getByRole('dialog', { name: 'Welcome back.' });
  await dialog.getByLabel('Email', { exact: true }).fill(account.email);
  await dialog.getByLabel('Password', { exact: true }).fill(account.password);
  await dialog.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: `Settings for ${account.email}` })).toBeVisible();
}

export async function createBoard(page: Page, title: string) {
  await page.getByRole('button', { name: 'New board', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'A fresh board. A fresh perspective.' });
  await dialog.getByLabel('Board name', { exact: true }).fill(title);
  await dialog.getByLabel('Start from').selectOption('blank');
  await dialog.getByRole('button', { name: 'Create board', exact: true }).click();
  await expect(page).toHaveURL(/\/b\/[\w-]+$/);
  await expect(page.getByRole('button', { name: 'Share', exact: true })).toBeVisible();
}
