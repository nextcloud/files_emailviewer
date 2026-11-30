/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import EmailViewVue2Adapter from './EmailViewVue2Adapter.ts'
import { PDF_HANDLER_ID } from './model/HandlerId.ts'
import { EML_MIME_TYPE, MSG_MIME_TYPE } from './model/MimeType.ts'

/**
 * Initialize files_emailviewer
 */
function initEmailViewer() {
	if (!OCA.Viewer) {
		// eslint-disable-next-line no-console
		console.debug('cannot register files_emailviewer because OCA.Viewer not found')
		return
	}

	const pdfHandler = OCA.Viewer.availableHandlers.find((handler) => handler.id === PDF_HANDLER_ID)
	if (!pdfHandler) {
		// eslint-disable-next-line no-console
		console.debug('cannot register files_emailviewer because the pdf handler for OCA.Viewer is unavailable')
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
