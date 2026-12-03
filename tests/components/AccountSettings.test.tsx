import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { it, expect, vi } from 'vitest';
import AccountSettings from '../../src/AccountSettings';
import { initializeColorScheme } from '../../src/color-scheme';

function setup() {
  initializeColorScheme();
  render(<AccountSettings displayName="Jamie" email="jamie@example.invalid" />);
  return userEvent.setup();
}

it('opens from the account, changes the palette, and keeps the selection on reopening', async () => {
  const user = setup();
  const account = screen.getByRole('button', { name: 'Settings for Jamie' });
  await user.click(account);
  const dialog = screen.getByRole('dialog', { name: 'Settings' });
  expect(within(dialog).getByRole('radio', { name: /Forest/ })).toBeChecked();
  await user.click(within(dialog).getByRole('radio', { name: /Lavender/ }));
  expect(document.documentElement.dataset.colorScheme).toBe('lavender');
  expect(localStorage.getItem('board-color-scheme')).toBe('lavender');
  await user.click(screen.getByRole('button', { name: 'Done' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(account).toHaveFocus();
  await user.click(account);
  expect(screen.getByRole('radio', { name: /Lavender/ })).toBeChecked();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(account).toHaveFocus();
});

it('supports keyboard opening and native radio navigation', async () => {
  const user = setup();
  await user.tab();
  await user.keyboard('{Enter}');
  await user.tab(); // close button
  await user.tab(); // checked Forest radio
  expect(screen.getByRole('radio', { name: /Forest/ })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: /Ocean/ })).toBeChecked();
  expect(document.documentElement.dataset.colorScheme).toBe('ocean');
});

it('explains a failed save without preventing the appearance change', async () => {
  const user = setup();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Full');
  });
  await user.click(screen.getByRole('button', { name: 'Settings for Jamie' }));
  await user.click(screen.getByRole('radio', { name: /Sunset/ }));
  expect(screen.getByRole('status')).toHaveTextContent('Browser storage is unavailable');
  expect(document.documentElement.dataset.colorScheme).toBe('sunset');
});

it('restores the trigger when a pointer click does not focus buttons (Safari)', async () => {
  const user = setup();
  const account = screen.getByRole('button', { name: 'Settings for Jamie' });
  fireEvent.click(account);
  await user.keyboard('{Escape}');
  expect(account).toHaveFocus();
});
