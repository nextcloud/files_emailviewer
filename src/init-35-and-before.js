/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import EmailViewVue2Adapter from './EmailViewVue2Adapter.ts'
import { EML_MIME_TYPE, MSG_MIME_TYPE } from './model/MimeType.ts'

/**
 * Initialize files_emailviewer
 */
function initEmailViewer() {
	if (!OCA.Viewer) {
		// eslint-disable-next-line no-console
		console.error('[files_emailviewer] Registering the email handler failed, as OCA.Viewer does not exist')
		return
	}

	OCA.Viewer.registerHandler({
		id: 'email',

		mimes: [
			MSG_MIME_TYPE,
			EML_MIME_TYPE,
		],

		component: EmailViewVue2Adapter,

		canCompare: false,
	})
}

initEmailViewer()
