/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { Page } from '@playwright/test'

import { expect } from '@playwright/test'
import { test } from './support/fixtures.ts'

const EMAIL_FILE_NAME = 'shared.eml'
const EMAIL = `From: Alice <alice@example.com>
To: Bob <bob@example.com>
Subject: A shared email
Date: Mon, 02 Nov 2026 08:00:00 +0000
MIME-Version: 1.0
Content-Type: text/plain; charset=utf-8

This email is shared by a public link.
`.replaceAll('\n', '\r\n')

test('A public share shows the email with download and print', async ({ uploadFile, shareFile, visitorPage }) => {
	await uploadFile(EMAIL_FILE_NAME, EMAIL)
	const token = await shareFile(EMAIL_FILE_NAME, { hideDownload: false })

	const pdfViewer = await openShare(visitorPage, token)

	await expect(pdfViewer.locator('#downloadButton')).toBeVisible()
	await expect(pdfViewer.locator('#printButton')).toBeVisible()
})

test('A public share that hides the download shows the email without download and print', async ({ uploadFile, shareFile, visitorPage }) => {
	await uploadFile(EMAIL_FILE_NAME, EMAIL)
	const token = await shareFile(EMAIL_FILE_NAME, { hideDownload: true })

	const pdfViewer = await openShare(visitorPage, token)

	await expect(pdfViewer.locator('#downloadButton')).toBeHidden()
	await expect(pdfViewer.locator('#printButton')).toBeHidden()
})

/**
 * Opens a public share of the email, and waits until the PDF viewer shows it.
 *
 * @param page the page of a visitor
 * @param token token of the share
 * @return the PDF.js viewer in the frame of src/views/EmailView.vue
 */
async function openShare(page: Page, token: string) {
	await page.goto(`s/${token}`)
	// Before Nextcloud 31, the public page of a shared file opens the viewer only for images, videos and audio.
	// Since then, it is the Files app, which opens the file with the viewer, see https://github.com/nextcloud/server/pull/45652
	const version = await page.evaluate(() => (window as unknown as { OC: { config: { version: string } } }).OC.config.version)
	test.skip(parseInt(version) < 31, 'The public page of a shared file opens the viewer only since Nextcloud 31')

	const pdfViewer = page.frameLocator('iframe.email-view__pdf-viewer-frame')
	// a rendered page of the PDF
	await expect(pdfViewer.locator('.page canvas').first()).toBeVisible({ timeout: 15_000 })
	return pdfViewer
}
