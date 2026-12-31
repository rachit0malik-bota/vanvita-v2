/**
 * Booking flow end-to-end test (Playwright).
 *
 * This file is a SPECIFICATION / TEMPLATE for the e2e tests.
 * Run against a real development server with DATABASE_URL set.
 *
 * To run:
 *   npx playwright test src/tests/booking.e2e.spec.ts
 *
 * Note: playwright is not installed in devDependencies yet – add it with:
 *   npm install -D @playwright/test
 *   npx playwright install
 */

/**
 * Full booking flow:
 *  1. Navigate to /book
 *  2. Week calendar loads available slots
 *  3. User clicks a slot
 *  4. User fills out the booking form
 *  5. User confirms
 *  6. Confirmation screen shows reference code
 *  7. Teacher portal shows the new session
 */

// These tests require @playwright/test which is installed separately.
// Skipping static check with a conditional export.

export {};

/*
import { test, expect, type Page } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
const PORTAL_URL = process.env.PLAYWRIGHT_PORTAL_URL ?? 'http://localhost:3000';

// Test teacher credentials (created by seed)
const TEACHER_EMAIL = process.env.TEST_TEACHER_EMAIL ?? 'ananya-deshmukh@vanvitawellbeing.com';
const TEACHER_PASSWORD = process.env.TEST_TEACHER_PASSWORD ?? 'changeme123';

test.describe('Public booking flow', () => {
  test('visitor can book a free intro session', async ({ page }: { page: Page }) => {
    await page.goto(`${BASE_URL}/book`);

    // Should show the consultation concierge
    await expect(page.locator('h1, h2').first()).toBeVisible();

    // Wait for calendar to load
    await page.waitForSelector('[data-testid="slot-button"]', { timeout: 10_000 });

    // Click the first available slot
    const slots = page.locator('[data-testid="slot-button"]');
    await slots.first().click();

    // Fill in the form
    await page.fill('input[type="text"][placeholder*="name" i]', 'Test User');
    await page.fill('input[type="email"]', 'test@example.com');

    // Confirm
    await page.click('button[type="submit"]');

    // Check confirmation
    await expect(page.getByText('confirmed', { exact: false })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/VV-/)).toBeVisible(); // reference code
  });
});

test.describe('Teacher portal flow', () => {
  test('teacher can log in and see sessions', async ({ page }: { page: Page }) => {
    await page.goto(`${PORTAL_URL}/portal/login`);

    await page.fill('input[type="email"]', TEACHER_EMAIL);
    await page.fill('input[type="password"]', TEACHER_PASSWORD);
    await page.click('button[type="submit"]');

    // Should redirect to sessions
    await expect(page).toHaveURL(/\/portal\/sessions/, { timeout: 10_000 });
    await expect(page.locator('h1')).toContainText('Sessions');
  });
});
*/
