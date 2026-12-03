import { test, expect, signIn } from './fixtures';

test('account settings apply every palette, survive reload, and fit the viewport', async ({
  page,
  account,
}) => {
  await signIn(page, account);
  const accountButton = page.getByRole('button', { name: `Settings for ${account.email}` });
  await accountButton.click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  for (const [name, id, background] of [
    ['Ocean', 'ocean', 'rgb(243, 247, 250)'],
    ['Lavender', 'lavender', 'rgb(248, 245, 251)'],
    ['Sunset', 'sunset', 'rgb(252, 246, 240)'],
    ['Forest', 'forest', 'rgb(248, 247, 242)'],
  ]) {
    await dialog.getByRole('radio', { name: new RegExp(name) }).check();
    await expect(page.locator('html')).toHaveAttribute('data-color-scheme', id);
    await expect(page.locator('html')).toHaveCSS('background-color', background);
  }
  await dialog.getByRole('radio', { name: /Ocean/ }).check();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(accountButton).toBeFocused();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-color-scheme', 'ocean');
  await accountButton.click();
  await expect(dialog.getByRole('radio', { name: /Ocean/ })).toBeChecked();
});

test('invalid preferences fall back without preventing sign-in', async ({ page, account }) => {
  await page.addInitScript(() => localStorage.setItem('board-color-scheme', 'retired-palette'));
  await signIn(page, account);
  await expect(page.locator('html')).toHaveAttribute('data-color-scheme', 'forest');
});
