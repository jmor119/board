import { expect, test } from './fixtures';

// Each test gets a fresh browser context: no saved account, cookies or auth state.
// These checks never submit credentials, create an account or send email.
test('a signed-out visitor can open and validate the sign-in form', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Big ideas/ })).toBeVisible();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  const login = page.getByRole('dialog', { name: 'Welcome back.' });
  await expect(login).toBeVisible();
  await expect(login.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();

  const email = login.getByLabel('Email', { exact: true });
  const password = login.getByLabel('Password', { exact: true });
  await login.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute('required', '');
  await expect(password).toHaveAttribute('type', 'password');

  await email.fill('smoke-test@example.invalid');
  await login.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(password).toBeFocused();
  await expect(login).toBeVisible();

  await login.getByRole('button', { name: 'New here? Create an account' }).click();
  await expect(page.getByRole('dialog', { name: 'Make room for your team.' })).toBeVisible();
  await expect(page.getByLabel('Your name', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Already have an account? Sign in' }).click();
  await expect(login).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(login).toBeHidden();
});

test('the direct login URL can be closed and the practice board works signed out', async ({
  page,
}) => {
  await page.goto('/login');
  const login = page.getByRole('dialog', { name: 'Welcome back.' });
  await expect(login).toBeVisible();
  await login.getByRole('button', { name: 'Close dialog' }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole('button', { name: 'Explore the board' }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByText('Practice board', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Collaborative whiteboard', { exact: true })).toBeVisible();
  await expect(page.getByRole('toolbar', { name: 'Whiteboard tools' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('an unopened board link offers guest entry and account sign-in', async ({ page }) => {
  await page.goto('/b/playwright-signed-out-probe');
  await expect(page.getByLabel('Your name', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Join the board' }).click();
  await expect(page.getByLabel('Your name', { exact: true })).toBeFocused();
  await page.getByRole('button', { name: /Private board\? Sign in to your account/ }).click();
  await expect(page.getByRole('dialog', { name: 'Welcome back.' })).toBeVisible();
});
