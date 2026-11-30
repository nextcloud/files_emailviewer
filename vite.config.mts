/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { createAppConfig } from '@nextcloud/vite-config'

export default createAppConfig({
	'init-35-and-before': 'src/init-35-and-before.js',
	'init-36-and-later': 'src/init-36-and-later.ts',
	'render-frame': 'src/render-frame.ts',
})
