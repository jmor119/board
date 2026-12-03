import { test, expect, signIn, createBoard } from './fixtures';

test('a new private board survives reload and stays in the dashboard', async ({
  page,
  account,
}) => {
  await signIn(page, account);
  await createBoard(page, 'Persistent retrospective');
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Persistent retrospective', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Back to your boards', exact: true }).click();
  await expect(
    page
      .getByRole('button')
      .filter({ has: page.getByRole('heading', { name: 'Persistent retrospective' }) }),
  ).toBeVisible();
});

test('host and guest collaborate, then closing the link removes guest access', async ({
  page,
  account,
  browser,
  guardNetwork,
}) => {
  await signIn(page, account);
  await createBoard(page, 'Shared retrospective');
  const boardUrl = page.url();
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await page.getByRole('button', { name: 'Open meeting link', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Close now' })).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();

  const guestContext = await browser.newContext();
  await guardNetwork(guestContext);
  try {
    const guest = await guestContext.newPage();
    await guest.goto(boardUrl);
    await guest.getByLabel('Your name', { exact: true }).fill('Guest tester');
    await guest.getByRole('button', { name: 'Join the board', exact: true }).click();
    await expect(guest.getByRole('button', { name: 'Share', exact: true })).toBeVisible();
    await guest.getByRole('button', { name: 'Sticky note (N)', exact: true }).click();
    await guest
      .getByLabel('Collaborative whiteboard', { exact: true })
      .click({ position: { x: 270, y: 190 } });
    const editor = guest.getByRole('textbox', { name: 'Edit board text' });
    await editor.fill('A shared idea from the guest');
    await editor.press('Tab');
    await expect(page.getByText('A shared idea from the guest', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Share', exact: true }).click();
    await page.getByRole('button', { name: 'Close now', exact: true }).click();
    await expect(page.getByText('Public access is closed.', { exact: true })).toBeVisible();
    await expect(
      guest.getByRole('heading', { name: /meeting link has closed|board isn.t available/ }),
    ).toBeVisible();
    await guest.reload();
    await expect(guest.getByRole('heading', { name: /board isn.t available/ })).toBeVisible();
    await expect(
      guest.getByText('A shared idea from the guest', { exact: true }),
    ).not.toBeVisible();
  } finally {
    await guestContext.close();
  }
});
