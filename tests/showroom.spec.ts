import { test, expect, type Page } from '@playwright/test'

const screenshotDirectory = process.env.TCF_PROOF_DIRECTORY
async function capture(page: Page, name: string) {
  if (!screenshotDirectory) return
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.screenshot({ path: screenshotDirectory + '/' + name + '.png' })
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function signInStaff(page: Page) {
  await page.getByRole('textbox', { name: 'Username', exact: true }).fill('staff')
  await page.getByLabel('Password', { exact: true }).fill('TwinCityDemo!')
  await button(page, 'Sign in').click()
}

async function add(page: Page, slug: string, configure?: () => Promise<void>) {
  await page.goto('/products/' + slug)
  if (configure) await configure()
  await button(page, 'Add to quote').click()
  await expect(page.getByRole('status')).toContainText('Added to your request')
}
test('customer travels from the room to a saved finish, measured plan and quote request', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'From imagination to your home.', exact: true }).first(),
  ).toBeVisible()
  await expect(page.locator('.screens')).toHaveCount(0)
  await button(page, 'Sunset').click()
  await capture(page, 'Home-Desktop')
  await button(page, 'Arc Lounge Chair').click()
  await page.locator('.pin-preview button').first().click()
  await page.getByRole('link', { name: 'View full details' }).click()
  await expect(page).toHaveURL(/\/products\/arc-lounge-chair/)
  await button(page, 'Olive').click()
  await button(page, 'Save to selection').click()
  await capture(page, 'Product-Desktop')
  await page.getByRole('link', { name: 'My selection, 1 saved' }).click()
  await expect(page.getByText('Natural walnut / Olive')).toBeVisible()
  await page.goto('/collections/living?q=DEMO-ARC-01')
  await expect(page.locator('body')).not.toContainText('fetchpriority=')
  await expect(page.getByRole('status')).toHaveText('1 piece')
  await page.getByRole('searchbox').fill('no match')
  await expect(page.getByRole('heading', { name: 'No pieces found' })).toBeVisible()
  await page.getByRole('link', { name: 'Clear filters' }).click()
  await expect(page.getByRole('status')).toHaveText('3 pieces')
  await capture(page, 'Catalogue-Desktop')
  await page.goto('/planner')
  await button(page, 'Load sample layout').click()
  await page.getByRole('button', { name: 'Arc Lounge Chair 3', exact: true }).click()
  await expect(page.getByText('No overlaps or wall crossings.')).toBeVisible()
  const x = page.getByRole('spinbutton', { name: 'Centre X (cm)' })
  await x.fill('130')
  await x.press('Enter')
  await expect(page.getByText('Arc Lounge Chair · Overlaps Orbit Coffee Table by 21 cm')).toBeVisible()
  await x.fill('109')
  await x.press('Enter')
  await expect(page.getByText('No overlaps or wall crossings.')).toBeVisible()
  await x.fill('35')
  await x.press('Enter')
  await expect(page.getByText('Arc Lounge Chair · left wall by 6 cm')).toBeVisible()
  await x.fill('64')
  await x.press('Enter')
  await capture(page, 'Planner-Desktop')
  await page.getByRole('combobox', { name: 'Unit', exact: true }).selectOption('ft')
  await page.getByRole('combobox', { name: 'Unit', exact: true }).selectOption('cm')
  await button(page, 'Save layout').click()
  await expect(page.getByRole('status').filter({ hasText: 'Layout saved' })).toBeVisible()
  await page.reload()
  await expect(page.locator('.footprint')).toHaveCount(4)
  await add(page, 'crescent-sofa')
  await add(page, 'arc-lounge-chair', async () => button(page, 'Olive').click())
  await button(page, 'Add to quote').click()
  await add(page, 'orbit-coffee-table')
  await page.goto('/quote')
  await expect(page.getByRole('heading', { name: 'PKR 310,000' })).toBeVisible()
  await page
    .getByRole('textbox', { name: /Request notes/ })
    .fill('Please confirm the Orbit price and an olive fabric sample.')
  await button(page, 'Prepare WhatsApp draft').click()
  await expect(page.getByRole('textbox', { name: 'Draft text' })).toHaveValue(/310,000/)
  await button(page, 'Close').click()
  await button(page, 'Print preview').click()
  await expect(page.locator('.print-sheet')).toContainText('DEMO-ORB-01')
  await button(page, 'Close').click()
  await capture(page, 'Request-Desktop')
  await button(page, 'Copy to showroom demo').click()
  await button(page, 'Copy to showroom demo').click()
  await expect(page.getByRole('link', { name: /E-005 · Open/ })).toBeVisible()
  await page.getByRole('link', { name: /E-005 · Open/ }).click()
  await signInStaff(page)
  await expect(page.getByRole('heading', { name: 'Enquiry E-005' })).toBeVisible()
  await button(page, 'Create quotation').click()
  await expect(page.getByRole('heading', { name: 'Quotation Q-003' })).toBeVisible()
  await button(page, 'Prepare quotation').click()
  await expect(page.getByRole('status')).toContainText('Resolve every unit price')
  await page.getByRole('spinbutton', { name: 'Unit price (PKR)', exact: true }).last().fill('40000')
  await page.getByRole('spinbutton', { name: 'Fixed discount (PKR)', exact: true }).fill('10000')
  await button(page, 'Prepare quotation').click()
  await expect(page.locator('.print-sheet')).toContainText('PKR 340,000')
  await capture(page, 'Quotation-Desktop')
  await button(page, 'Create revision').click()
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).first().fill('2')
  await button(page, 'Save draft').click()
  await button(page, 'Revision 1').click()
  await expect(page.locator('.print-sheet')).toContainText('PKR 340,000')
  await page.goto('/demo')
  await expect(page.getByRole('link', { name: 'Open enquiries 5' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pending quotations 3' })).toBeVisible()
  await capture(page, 'Desk-Desktop')
  await page.goto('/demo/quotations?record=Q-003')
  await button(page, 'Prepare quotation').click()
  await button(page, 'Mark accepted').click()
  await page.goto('/demo/enquiries?record=E-005')
  await page.getByRole('combobox', { name: 'Enquiry stage' }).selectOption('Order confirmed')
  await button(page, 'Save enquiry update').click()
  await page.goto('/demo')
  await expect(page.getByRole('link', { name: 'Pending quotations 2' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open enquiries 4' })).toBeVisible()
  expect(errors).toEqual([])
})
test('staff creates, edits, archives and restores a sample catalogue item', async ({ page }) => {
  await page.goto('/demo/catalogue')
  await signInStaff(page)
  await expect(page.locator('.desk-row')).toHaveCount(12)
  await page.getByRole('link', { name: 'Add product' }).click()
  await page.getByRole('textbox', { name: 'Product name' }).fill('Drafting Stool')
  await page.getByRole('textbox', { name: 'SKU' }).fill('DEMO-ARC-01')
  await page.getByRole('textbox', { name: 'Material', exact: true }).fill('Oak')
  await page.getByRole('textbox', { name: 'Category', exact: true }).fill('Stool')
  await page
    .getByRole('textbox', { name: 'Description', exact: true })
    .fill('A timber stool for a compact workspace.')
  await page.getByRole('spinbutton', { name: 'Width (cm)', exact: true }).fill('40')
  await page.getByRole('spinbutton', { name: 'Depth (cm)', exact: true }).fill('40')
  await page.getByRole('spinbutton', { name: 'Height (cm)', exact: true }).fill('46')
  await button(page, 'Use room study').click()
  await button(page, 'Save product').click()
  await expect(page.getByText('This SKU is already in use.')).toBeVisible()
  await page.getByRole('textbox', { name: /^SKU/ }).fill('DEMO-STOOL-01')
  await button(page, 'Preview draft').click()
  await expect(page.getByRole('dialog')).toContainText('Draft preview')
  await button(page, 'Close').click()
  await button(page, 'Save product').click()
  await expect(page.getByRole('link', { name: 'Preview as customer' })).toHaveAttribute(
    'href',
    '/products/drafting-stool',
  )
  await page.getByRole('checkbox', { name: 'Available', exact: true }).uncheck()
  await button(page, 'Save product').click()
  await page.getByRole('link', { name: 'Preview as customer' }).click()
  await expect(page.getByText('Unavailable', { exact: true })).toBeVisible()
  await page.goBack()
  await button(page, 'Archive product').click()
  await button(page, 'Confirm archive').click()
  await page.goto('/products/drafting-stool')
  await expect(page.getByRole('heading', { name: 'Piece unavailable' })).toBeVisible()
  await page.goto('/demo/catalogue?stock=archived')
  await page.getByRole('link', { name: /Drafting Stool/ }).click()
  await button(page, 'Restore product').click()
  await button(page, 'Confirm restore').click()
  await page.goto('/products/drafting-stool')
  await expect(page.getByRole('heading', { name: 'Drafting Stool' })).toBeVisible()
})
test('phone layout, menu, artwork and 3D fallback remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await page.goto('/')
  await button(page, 'Sunset').click()
  await capture(page, 'Home-Phone')
  await button(page, 'Open menu').click()
  await expect(button(page, 'Close')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Open menu')).toBeFocused()
  for (const [url, name] of [
    ['/collections', 'Catalogue'],
    ['/products/arc-lounge-chair', 'Product'],
    ['/planner', 'Planner'],
    ['/quote', 'Quote'],
    ['/demo', 'Desk'],
    ['/demo/catalogue', 'Staff-Catalogue'],
    ['/demo/enquiries', 'Enquiries'],
    ['/demo/quotations', 'Quotations'],
  ]) {
    await page.goto(url)
    if (url === '/demo') {
      await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await capture(page, 'Staff-Sign-In-Phone')
      await signInStaff(page)
    }
    await expect(page.locator('main h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (name === 'Planner') await button(page, 'Load sample layout').click()
    if (['Catalogue', 'Planner', 'Desk'].includes(name)) await capture(page, name + '-Phone')
  }
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    const recover = function (this: HTMLCanvasElement, name: string, ...args: unknown[]) {
      return name.startsWith('webgl') ? null : Reflect.apply(original, this, [name, ...args])
    }
    HTMLCanvasElement.prototype.getContext = recover as typeof original
  })
  await page.goto('/studio')
  await expect(page.getByText(/3D unavailable/)).toBeVisible()
  await button(page, 'Olive').click()
  await button(page, 'Oak').click()
  await button(page, 'Side').click()
  await expect(page.locator('.stage img')).toHaveAttribute('src', /oak-olive-side/)
})

test('quote configuration changes reach the draft and combine matching lines', async ({ page }) => {
  await add(page, 'arc-lounge-chair', async () => button(page, 'Olive').click())
  await add(page, 'arc-lounge-chair')
  await page.goto('/quote')
  const lines = page.locator('.request-line')
  await expect(lines).toHaveCount(2)
  await lines.filter({ hasText: 'Cognac' }).getByRole('button', { name: 'Edit configuration' }).click()
  const edit = page.getByRole('dialog', { name: 'Edit quote configuration' })
  await edit.getByRole('button', { name: 'Olive', exact: true }).click()
  await edit.getByRole('button', { name: 'Update quote line' }).click()
  await expect(lines).toHaveCount(1)
  await expect(lines.getByRole('spinbutton', { name: 'Quantity' })).toHaveValue('2')
  await expect(page.getByRole('heading', { name: 'PKR 130,000' })).toBeVisible()
  await button(page, 'Copy to showroom demo').click()
  await expect(page.getByRole('link', { name: /E-005 · Open/ })).toBeVisible()
  await lines.getByRole('button', { name: 'Edit configuration' }).click()
  await edit.getByRole('button', { name: 'Oak', exact: true }).click()
  await edit.getByRole('button', { name: 'Update quote line' }).click()
  await expect(page.getByRole('link', { name: /E-005 · Open/ })).toHaveCount(0)
  await button(page, 'Prepare WhatsApp draft').click()
  await expect(page.getByRole('textbox', { name: 'Draft text' })).toHaveValue(/Oak \/ Olive/)
})

test('an uploaded Arc cover appears alongside the model still views', async ({ page }) => {
  await page.goto('/demo/catalogue?record=ARC')
  await signInStaff(page)
  await expect(page.getByRole('heading', { name: 'Arc Lounge Chair' })).toBeVisible()
  const buffer = await page.screenshot({ clip: { x: 18, y: 16, width: 145, height: 92 } })
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'sample.png', mimeType: 'image/png', buffer })
  await expect(page.getByText('Image added to draft.')).toBeVisible()
  await button(page, 'Move image 2 up').click()
  await page.getByRole('textbox', { name: 'Cover description' }).fill('Approved Arc cover sample')
  await button(page, 'Save product').click()
  await expect(page.getByRole('status')).toContainText('Product saved.')
  await page.getByRole('link', { name: 'Preview as customer' }).click()
  const gallery = page.locator('.gallery')
  await expect(gallery.getByRole('img', { name: 'Approved Arc cover sample' })).toHaveAttribute(
    'src',
    /^data:image\/webp/,
  )
  await gallery.getByRole('button', { name: 'Side', exact: true }).click()
  await expect(gallery.locator('img')).toHaveAttribute('src', /walnut-cognac-side/)
  await gallery.getByRole('button', { name: 'Cover image' }).click()
  await expect(gallery.getByRole('img', { name: 'Approved Arc cover sample' })).toBeVisible()
})

test('staff login gates deep links, keeps a tab session and clears access on sign out', async ({
  page,
  context,
}) => {
  const staffPath = '/demo/quotations?record=Q-001'
  await page.goto(staffPath)
  await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Quotation Q-001' })).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText(/demo|TwinCityDemo!/i)
  await expect(page.getByRole('textbox', { name: 'Username', exact: true })).toHaveValue('')
  await expect(page.getByLabel('Password', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'password')
  await capture(page, 'Staff-Sign-In-Desktop')
  await page.getByRole('textbox', { name: 'Username', exact: true }).fill('staff')
  await page.getByLabel('Password', { exact: true }).fill('incorrect')
  await button(page, 'Sign in').click()
  await expect(page.getByRole('alert')).toHaveText('The username or password is incorrect.')
  await signInStaff(page)
  await expect(page).toHaveURL(/\/demo\/quotations\?record=Q-001$/)
  await expect(page.getByRole('heading', { name: 'Quotation Q-001' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Quotation Q-001' })).toBeVisible()
  const navigation = page.getByRole('navigation', { name: 'Staff sections' })
  for (const width of [320, 402, 768, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(navigation.getByRole('link')).toHaveCount(4)
    await expect(navigation.getByRole('link', { name: 'Quotations' })).toHaveAttribute('aria-current', 'page')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  const newTab = await context.newPage()
  await newTab.goto('/demo')
  await expect(newTab.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
  await newTab.close()
  await button(page, 'Sign out').click()
  await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeFocused()
  await page.goto('/demo/catalogue')
  await expect(page.getByRole('heading', { name: 'Staff sign-in' })).toBeVisible()
  await page.goto('/collections')
  await expect(page.getByRole('heading', { name: 'The collections' })).toBeVisible()
})

test('curtains replay on full reload and skip in-app returns and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => localStorage.setItem('tcf.v1.opened', '1'))
  const curtains = page.locator('.screens')
  const panels = curtains.locator(':scope > div')
  async function expectOpening() {
    await expect(curtains).toBeVisible()
    await expect(panels.first()).toHaveCSS('animation-name', 'pull')
  }

  await page.goto('/')
  await expectOpening()
  await expect(curtains).toHaveCount(0)
  await button(page, 'Sunset').click()
  await page.reload()
  await expectOpening()
  await expect(button(page, 'Sunset')).toHaveAttribute('aria-pressed', 'true')

  await page.keyboard.press('Tab')
  await expect(curtains).toHaveCount(0)
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Collections' }).click()
  await expect(page).toHaveURL(/\/collections$/)
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Living room' })).toBeVisible()
  await expect(curtains).toHaveCount(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Living room' })).toBeVisible()
  await expect(curtains).toHaveCount(0)
})
