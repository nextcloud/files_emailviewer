/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { User } from '@nextcloud/e2e-test-server'
import type { Page } from '@playwright/test'

import { createRandomUser, login } from '@nextcloud/e2e-test-server/playwright'
import { test as base, expect } from '@playwright/test'

interface Fixtures {
	user: User
	uploadFile: (fileName: string, content: string) => Promise<void>
	shareFile: (fileName: string, options: { hideDownload: boolean }) => Promise<string>
	visitorPage: Page
}

/**
 * Each test gets a new random user, and its page is logged in as that user.
 */
export const test = base.extend<Fixtures>({
	user: async ({ page }, use) => {
		const user = await createRandomUser()
		await login(page.request, user)
		await use(user)
	},

	/**
	 * Upload a file into the root folder of the user.
	 *
	 * Nextcloud detects the MIME type from the file extension.
	 * Uses Basic auth from a context without the session cookie of `page`, which would require a CSRF token.
	 */
	uploadFile: async ({ request, baseURL, user }, use) => {
		await use(async (fileName, content) => {
			const response = await request.put(new URL(`../remote.php/dav/files/${user.userId}/${fileName}`, baseURL).href, {
				data: content,
				headers: authorizationOf(user),
			})
			expect(response.status()).toBe(201)
		})
	},

	/**
	 * Share a file of the root folder of the user by a public link, and return the token of the share.
	 * Uses Basic auth like `uploadFile`.
	 */
	shareFile: async ({ request, baseURL, user }, use) => {
		await use(async (fileName, { hideDownload }) => {
			const sharesUrl = new URL('../ocs/v2.php/apps/files_sharing/api/v1/shares', baseURL).href
			const headers = {
				...authorizationOf(user),
				'OCS-APIRequest': 'true',
				Accept: 'application/json',
			}
			const created = await request.post(sharesUrl, {
				headers,
				// a public link
				form: { path: `/${fileName}`, shareType: 3 },
			})
			expect(created.ok()).toBe(true)
			const share = (await created.json()).ocs.data as { id: string, token: string }

			if (hideDownload) {
				const updated = await request.put(`${sharesUrl}/${share.id}`, {
					headers,
					form: { hideDownload: 'true' },
				})
				expect(updated.ok()).toBe(true)
			}
			return share.token
		})
	},

	/**
	 * A page that is not logged in, like of a visitor of a public share.
	 */
	visitorPage: async ({ browser, baseURL }, use) => {
		const context = await browser.newContext({ baseURL })
		await use(await context.newPage())
		await context.close()
	},
})

/**
 * @param user the user
 * @return the header of Basic auth as the user
 */
function authorizationOf(user: User): { Authorization: string } {
	return {
		Authorization: `Basic ${Buffer.from(`${user.userId}:${user.password}`).toString('base64')}`,
	}
}
