import { test, expect } from '@playwright/test';

const APP_URL = 'https://todomvc.com/examples/react/dist/';

// ---- Helpers (reusable, keeps tests short and readable) ----
async function addTodos(page, items) {
  const input = page.getByTestId('text-input');
  for (const item of items) {
    await input.fill(item);
    await input.press('Enter');
  }
}

const rows = (page) => page.getByTestId('todo-list').getByRole('listitem');
const rowByText = (page, text) => page.getByRole('listitem').filter({ hasText: text });

test.describe('TodoMVC UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(APP_URL);
  });

  // TC-UI-01 / TC-UI-02 / TC-UI-03 / TC-UI-04
  test('add, complete, filter and clear todos @sanity @regression', async ({ page }) => {
    await addTodos(page, ['Buy Grocery', 'Go for Walk', 'Rest and play']);
    await expect(rows(page)).toHaveCount(3);

    await rowByText(page, 'Buy Grocery').getByTestId('todo-item-toggle').check();
    await rowByText(page, 'Rest and play').getByTestId('todo-item-toggle').check();

    await page.getByRole('link', { name: 'Active' }).click();
    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByTestId('todo-list')).toContainText('Go for Walk');

    await page.getByRole('link', { name: 'Completed' }).click();
    await expect(rows(page)).toHaveCount(2);

    await page.getByRole('button', { name: 'Clear completed' }).click();
    await page.getByRole('link', { name: 'All' }).click();
    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByTestId('todo-list')).toContainText('Go for Walk');
  });

  // TC-UI-05 (delete)
  test('delete a todo @regression', async ({ page }) => {
    await addTodos(page, ['Pay bills', 'Call bank']);
    const row = rowByText(page, 'Pay bills');
    await row.hover();
    await row.getByTestId('todo-item-button').click();

    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByTestId('todo-list')).not.toContainText('Pay bills');
  });

  // TC-UI-06 (items-left counter)
  test('items-left counter updates when a todo is completed @regression', async ({ page }) => {
    await addTodos(page, ['One', 'Two']);
    await expect(page.getByText('2 items left')).toBeVisible();

    await rowByText(page, 'One').getByTestId('todo-item-toggle').check();
    await expect(page.getByText('1 item left')).toBeVisible();
  });

  // TC-UI-07 (negative: empty input)
  test('empty input does not create a todo (negative) @regression', async ({ page }) => {
    const input = page.getByTestId('text-input');
    await input.fill('');
    await input.press('Enter');
    await expect(rows(page)).toHaveCount(0);
  });

  // TC-UI-08 (boundary: long text)
  test('very long todo text is accepted (boundary) @regression', async ({ page }) => {
    const longText = 'A'.repeat(200);
    await addTodos(page, [longText]);
    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByTestId('todo-list')).toContainText(longText);
  });

  // TC-UI-09 (state persists after reload)
  test('todos persist after page reload @regression', async ({ page }) => {
    await addTodos(page, ['Persist me']);
    await page.reload();
    await expect(page.getByTestId('todo-list')).toContainText('Persist me');
  });
});
