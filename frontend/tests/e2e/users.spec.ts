import { expect, test } from '@playwright/test'

test('create a user through the UI and see it in the list', async ({
  page,
}) => {
  const unique = Date.now().toString(36)
  const email = `e2e-${unique}@example.com`
  const name = `E2E User ${unique}`

  await page.goto('/users')
  await page.getByRole('link', { name: 'New user' }).first().click()
  await expect(page).toHaveURL(/\/users\/new$/)

  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Name').fill(name)
  await page.getByRole('button', { name: 'Create user' }).click()

  await expect(page).toHaveURL(/\/users(\?.*)?$/)
  await expect(page.getByRole('link', { name })).toBeVisible()
  await expect(page.getByRole('cell', { name: email })).toBeVisible()

  // Detail page (second read is served from Redis; see backend logs: "user cache hit").
  await page.getByRole('link', { name }).click()
  await expect(page.getByRole('heading', { name })).toBeVisible()
})

test('server-side conflict is shown on the form', async ({ page }) => {
  const email = `dup-${Date.now().toString(36)}@example.com`
  for (const attempt of [1, 2]) {
    await page.goto('/users/new')
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Name').fill(`Dup ${attempt}`)
    await page.getByRole('button', { name: 'Create user' }).click()
    if (attempt === 1) await expect(page).toHaveURL(/\/users(\?.*)?$/)
  }
  await expect(page.getByText('email already registered')).toBeVisible()
})
