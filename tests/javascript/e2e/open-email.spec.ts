/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { Page } from '@playwright/test'

import { expect } from '@playwright/test'
import { test } from './support/fixtures.ts'

const EMAIL_FILE_NAME = 'hello.eml'
const EMAIL_SUBJECT = 'Greetings from the e2e test'
const EMAIL_BODY = 'This text is rendered into the PDF.'
const EMAIL = `From: Alice <alice@example.com>
To: Bob <bob@example.com>
Subject: ${EMAIL_SUBJECT}
Date: Mon, 02 Nov 2026 08:00:00 +0000
MIME-Version: 1.0
Content-Type: text/plain; charset=utf-8

${EMAIL_BODY}
`.replaceAll('\n', '\r\n')

test('Opening an email shows it as PDF in the PDF viewer', async ({ page, uploadFile }) => {
	await uploadFile(EMAIL_FILE_NAME, EMAIL)
	await page.goto('apps/files')

	await page.locator(`[data-cy-files-list-row-name="${EMAIL_FILE_NAME}"] [data-cy-files-list-row-name-link]`).click()

	await expectEmailInPdfViewer(page)
})

test.describe(() => {
	// The Files app registers a service worker that controls the page at once,
	// and in WebKit `page.route` does not see the requests of a page controlled by a service worker.
	test.use({
		serviceWorkers: async ({ browserName }, use) => {
			await use(browserName === 'webkit' ? 'block' : 'allow')
		},
	})

	// The Files app decides when it lists a file whether the viewer can open it, and downloads the file otherwise.
	test('Opening an email shows it as PDF when the script that registers the handler loads slowly', async ({ page, uploadFile }) => {
		let isInitScriptRequested = false
		await page.route(/\/files_emailviewer\/js\/files_emailviewer-init-[^/]*\.mjs/, async (route) => {
			isInitScriptRequested = true
			// long enough for the Files app to list the files, if it does not wait for the script
			await new Promise((resolve) => setTimeout(resolve, 2_000))
			await route.continue()
		})
		await uploadFile(EMAIL_FILE_NAME, EMAIL)
		await page.goto('apps/files')

		await page.locator(`[data-cy-files-list-row-name="${EMAIL_FILE_NAME}"] [data-cy-files-list-row-name-link]`).click()

		await expectEmailInPdfViewer(page)
		expect(isInitScriptRequested).toBe(true)
	})

	// On Nextcloud 36 and up, the viewer of the server shows the error when `onInit` of the handler fails.
	// The Viewer app of Nextcloud 35 and older needs src/EmailViewVue2Adapter.ts to report it.
	test('Opening an email shows the error of the Viewer when the view fails to load', async ({ page, uploadFile }) => {
		let isViewChunkRequested = false
		await page.route(/\/files_emailviewer\/js\/defineEmailViewElement35AndBefore-[^/]*\.chunk\.mjs/, async (route) => {
			isViewChunkRequested = true
			await route.abort()
		})
		await uploadFile(EMAIL_FILE_NAME, EMAIL)
		await page.goto('apps/files')

		const version = await page.evaluate(() => (window as unknown as { OC: { config: { version: string } } }).OC.config.version)
		test.skip(parseInt(version) >= 36, 'The viewer of Nextcloud 36 and up handles the error')

		await page.locator(`[data-cy-files-list-row-name="${EMAIL_FILE_NAME}"] [data-cy-files-list-row-name-link]`).click()

		await expect(page.locator('#viewer').getByText(`Error loading ${EMAIL_FILE_NAME}`)).toBeVisible()
		await expect(page.locator('#viewer')).not.toHaveClass(/\bicon-loading\b/)
		expect(isViewChunkRequested).toBe(true)
	})
})

/**
 * @param page page with the opened email
 */
async function expectEmailInPdfViewer(page: Page): Promise<void> {
	// The PDF viewer shows the PDF in an iframe from a `blob:` URL, which the Content Security Policy has to allow.
	const pdfViewer = page.frameLocator('iframe[src*="files_pdfviewer"]')
	await expect(pdfViewer.locator('.textLayer').getByText(EMAIL_SUBJECT)).toBeVisible({ timeout: 15_000 })
	await expect(pdfViewer.locator('.textLayer').getByText(EMAIL_BODY)).toBeVisible()
}
