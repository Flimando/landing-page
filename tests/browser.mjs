import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { products } from '../src/products.ts'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const baseURL = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
async function open(width, height, options = {}) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height },
    reducedMotion: 'reduce',
    ...options,
  })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (error) => issues.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource'))
      issues.push(m.text().slice(0, 200))
  })
  return page
}
async function fit(page) {
  await page.evaluate(() => document.fonts.ready)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  assert.ok(
    overflow <= 1,
    page.url() + ' overflow ' + overflow + ' px at ' + page.viewportSize().width,
  )
}
try {
  const page = await open(390, 844)
  await page.goto('/')
  await page.locator('.menu').click()
  assert.ok(await page.locator('nav').isVisible())
  await page.keyboard.press('Escape')
  assert.ok(!(await page.locator('nav').isVisible()))
  assert.equal(await page.locator('canvas').count(), 0)
  for (const product of products) {
    await page.locator('select').selectOption(product.id)
    assert.ok(
      (await page.locator('.picker a').getAttribute('href')).includes('product=' + product.id),
    )
  }
  await page.locator('select').selectOption('sons-of-the-forest')
  await page.locator('.picker button').click()
  await page.locator('dialog[open]').waitFor()
  await page.locator('input[name=cores]').fill('0')
  assert.equal(await page.locator('dialog output').innerText(), 'Werte prüfen')
  await page.locator('.plans button').last().click()
  await page.getByRole('checkbox').check()
  await page.locator('dialog .button').click()
  assert.match(await page.locator('.picker output').textContent(), /45,40/)
  await page.locator('select').selectOption('coding')
  await page.locator('select').selectOption('sons-of-the-forest')
  assert.match(await page.locator('.picker output').textContent(), /45,40/)
  await page.locator('.picker a').click()
  await page.getByRole('heading', { name: 'Sons of the Forest anfragen' }).waitFor()
  assert.match(await page.locator('textarea').inputValue(), /45,40/)
  await page.locator('[name=name]').fill('Test')
  await page.locator('[name=email]').fill('test@example.org')
  await page.route('**/send_message.php', (route) =>
    route.fulfill({ status: 503, json: { sent: false } }),
  )
  await page.locator('form button').click()
  await page.getByText('Versand nicht bestätigt.', { exact: false }).waitFor()
  assert.equal(await page.locator('[name=name]').inputValue(), 'Test')
  await page.route('**/send_message.php', (route) => route.fulfill({ json: { sent: true } }))
  await page.locator('form button').click()
  await page.getByText('Danke, deine Nachricht wurde versendet.').waitFor()
  await page.getByText('Ausstattung ändern').click()
  await page.locator('#sons-of-the-forest[open]').waitFor()
  assert.match(await page.locator('#sons-of-the-forest small').textContent(), /45,40/)
  await page.locator('[type=search]').fill('counterstrike')
  assert.equal(await page.locator('details').count(), 1)
  await page.goto('/dashboard.html?product=asseto-corsa')
  await page.locator('#asseto-corsa[open]').waitFor()
  console.log(
    'Passed: 12 products, configuration, drafts, contact, mocked delivery, search, old links',
  )
  for (const route of [
    '/',
    '/produkte',
    '/kontakt',
    '/support',
    '/dashboard',
    '/impressum',
    '/datenschutz',
    '/agb',
    '/security-acknowledgements',
    '/404',
  ]) {
    const res = await page.goto(route)
    assert.equal(res.status(), 200)
    await page.waitForLoadState('networkidle')
    for (const width of [320, 390, 768, 920, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await fit(page)
    }
  }
  console.log('Passed: 10 pages at 6 widths')
  const noJS = await open(375, 812, { javaScriptEnabled: false })
  await noJS.goto('/')
  await noJS.locator('.print').waitFor()
  assert.ok(await noJS.locator('nav').isVisible())
  assert.equal(await noJS.locator('details').count(), 8)
  const motion = await open(1280, 720, { reducedMotion: 'no-preference' })
  await motion.goto('/')
  await motion.locator('canvas').waitFor({ timeout: 20000 })
  await motion.locator('.print').waitFor({ state: 'detached', timeout: 20000 })
  await motion.locator('.rack').hover({ position: { x: 120, y: 190 } })
  await motion.locator('.quick button').nth(2).click()
  assert.equal(await motion.locator('select').inputValue(), 'teamspeak')
  await motion.locator('.walk a').click()
  await motion.waitForFunction(
    () => Math.abs(document.querySelector('#server').getBoundingClientRect().top) < 3,
  )
  await motion.emulateMedia({ reducedMotion: 'reduce' })
  await motion.locator('.print').waitFor()
  await motion.locator('canvas').waitFor({ state: 'detached' })
  assert.deepEqual(issues, [])
  console.log('Passed: SSR without JS, WebGL interaction, reduced motion, browser error check')
} finally {
  await browser.close()
  server.httpServer.close()
}
