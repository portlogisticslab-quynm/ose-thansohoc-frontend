import { expect, test, type Page } from '@playwright/test'

async function openReading(page: Page, usedName = '') {
  await page.goto('/')
  await page.getByLabel('Họ tên khai sinh, có dấu').fill('Nguyễn Văn An')
  await page.getByLabel('Ngày', { exact: true }).fill('15')
  await page.getByLabel('Tháng', { exact: true }).fill('10')
  await page.getByLabel('Năm', { exact: true }).fill('1998')
  await page.getByText('Tên thường dùng và năm muốn xem').click()
  await page.getByLabel('Tên thường dùng (không bắt buộc)').fill(usedName)
  await page.getByLabel('Năm muốn xem').fill('2027')
  await page.getByLabel(/Tôi đồng ý/).check()
  await page.getByRole('button', { name: 'Tính chỉ số' }).click()
  await expect(page.getByText('NGUYEN')).toBeVisible()
  await page.getByRole('button', { name: 'Đúng rồi, xem bài' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nguyễn Văn An')
}

test('đi trọn luồng và giữ dữ liệu sau khi tải lại', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await openReading(page, 'An Nguyễn')

  await expect(page.locator('.quick b')).toHaveText(['16/7', '6', '3', '1', '2', '1'])
  await expect(page.getByText('app dùng 1, cách kia cho 8')).toBeVisible()
  await expect(page.getByText('app dùng 2, cách kia cho 22')).toBeVisible()
  await expect(page.getByText('Tên thường dùng: An Nguyễn')).toBeVisible()
  await expect(page.getByText('đang ở đây')).toHaveCount(2)
  await expect(page.locator('.pending')).toHaveCount(0)

  await expect(page.locator('#nen-tang .detail')).toHaveCount(5 + 1 + 3 + 3 + 3 + 2)
  await expect(page.getByRole('heading', { name: /Cầu nối Đường đời và Biểu đạt/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Tháng \d+/ })).toHaveCount(12)

  await page.getByText('Xem phép tính').first().click()
  await expect(page.getByText('1 + 6 + 9 = 16 → 7')).toBeVisible()

  await page.getByRole('radio', { name: 'Không đúng' }).first().check()
  await page.getByRole('button', { name: 'Viết phần tổng hợp' }).click()
  await expect(page.getByText('Số 1 lặp lại')).toBeVisible()
  await expect(page.getByText('không dùng AI')).toBeVisible()

  await page.getByLabel('Giá trị bạn muốn sống theo trong thời gian tới').fill('Trung thực')
  await page.locator('.choices input').first().check()
  await expect(page.getByText('Việc nhỏ để thử:')).toBeVisible()
  await page.getByLabel('Nhật ký chiêm nghiệm').fill('Hôm nay mình đi chậm lại.')
  await page.getByRole('button', { name: 'Lưu vào máy này' }).click()

  await page.reload()
  await expect(page.getByText('Hôm nay mình đi chậm lại.')).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Không đúng' }).first()).toBeChecked()
  await expect(page.getByLabel('Giá trị bạn muốn sống theo trong thời gian tới')).toHaveValue('Trung thực')
  expect(errors).toEqual([])
})

test('báo rõ khi nhập sai', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Tính chỉ số' }).click()
  await expect(page.getByRole('alert')).toHaveText('Hãy nhập họ tên khai sinh.')
  await page.getByLabel('Họ tên khai sinh, có dấu').fill('An 9')
  await page.getByLabel('Ngày', { exact: true }).fill('30')
  await page.getByLabel('Tháng', { exact: true }).fill('2')
  await page.getByLabel('Năm', { exact: true }).fill('1998')
  await page.getByRole('button', { name: 'Tính chỉ số' }).click()
  await expect(page.getByRole('alert')).toContainText('không có trong lịch')
  await page.getByLabel('Ngày', { exact: true }).fill('28')
  await page.getByLabel(/Tôi đồng ý/).check()
  await page.getByRole('button', { name: 'Tính chỉ số' }).click()
  await expect(page.getByRole('alert')).toContainText('ký tự không phải chữ cái')
})

test('xóa sạch dữ liệu trên máy', async ({ page }) => {
  await openReading(page)
  await page.getByRole('link', { name: 'Hồ sơ' }).click()
  await page.getByRole('button', { name: 'Xóa toàn bộ dữ liệu' }).click()
  await page.getByRole('button', { name: 'Xóa hết' }).click()
  await expect(page.getByText('Chưa có hồ sơ nào.')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('tina.profiles.v1'))).toBe('[]')
})

test('không tràn ngang ở màn hình 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await page.goto('/')
  expect(await overflow()).toBeLessThanOrEqual(0)
  await openReading(page)
  expect(await overflow()).toBeLessThanOrEqual(0)
})

test('xem hợp đôi mà không lưu người thứ hai', async ({ page }) => {
  await openReading(page)
  await page.getByRole('link', { name: 'Xem hợp đôi' }).click()
  await page.getByRole('button', { name: 'So hai người' }).click()
  await expect(page.getByRole('alert')).toHaveText('Người thứ nhất: hãy nhập họ tên khai sinh.')
  const [first, second] = [page.locator('fieldset').nth(0), page.locator('fieldset').nth(1)]
  await first.getByRole('combobox').selectOption({ label: 'Nguyễn Văn An' })
  await expect(first.getByLabel('Năm sinh')).toHaveValue('1998')
  await second.getByLabel('Họ tên khai sinh, có dấu').fill('Trần Thị Bình')
  await second.getByLabel('Ngày sinh').fill('2')
  await second.getByLabel('Tháng sinh').fill('1')
  await second.getByLabel('Năm sinh').fill('1990')
  await page.getByLabel(/Tôi đồng ý/).check()
  await page.getByRole('button', { name: 'So hai người' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nguyễn Văn An và Trần Thị Bình')
  await expect(page.getByText('Hai nét trầm, nghiêm túc và ưa sự thật.')).toBeVisible()
  await expect(page.locator('.pending')).toHaveCount(0)
  await expect(page.locator('.pairrow')).toHaveCount(3)
  expect(await page.evaluate(() => localStorage.getItem('tina.profiles.v1'))).not.toContain('Bình')
  await page.setViewportSize({ width: 360, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
