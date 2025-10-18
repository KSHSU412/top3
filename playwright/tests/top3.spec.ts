import { expect, test } from '@playwright/test';

test.describe('TOP 3 focus flow', () => {
  test('enforces three slots, blocks fourth, and persists completion', async ({ page }) => {
    await page.goto('/');

    const inputs = page.getByTestId('top3-item-input');
    await expect(inputs).toHaveCount(3);

    await page.getByRole('button', { name: /add another focus/i }).click();
    await expect(page.getByText(/only three items fit in top 3/i)).toBeVisible();

    await inputs.nth(0).fill('Plan weekly review');
    await inputs.nth(0).press('Enter');

    const toggle = page.getByTestId('top3-toggle').first();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.reload();

    await expect(inputs.nth(0)).toHaveValue('Plan weekly review');
    const toggleAfterReload = page.getByTestId('top3-toggle').first();
    await expect(toggleAfterReload).toHaveAttribute('aria-pressed', 'true');
  });
});
