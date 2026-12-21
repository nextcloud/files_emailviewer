/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { t } from '@nextcloud/l10n'
import { getHandlers, registerHandler } from '@nextcloud/viewer'
import { EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME } from './emailViewElementName.ts'
import { PDF_HANDLER_ID } from './model/HandlerId.ts'
import { EML_MIME_TYPE, MSG_MIME_TYPE } from './model/MimeType.ts'

const MIME_TYPES = [EML_MIME_TYPE, MSG_MIME_TYPE]

// The handler for the viewer of Nextcloud 36 and up, loaded on every page by lib/Listeners/RegisterViewerHandler36AndLaterListener.php.
// Nextcloud 35 and older register it with the Viewer app in src/init-35-and-before.js.
registerHandler({
	id: 'files_emailviewer',
	displayName: t('files_emailviewer', 'Email viewer'),
	tagName: EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME,
	// The email is shown as PDF by the handler of files_pdfviewer.
	// Checked when a file is opened, as the script of files_pdfviewer might register it after this one.
	// The viewer asks every handler whether it opens the given files, so without the MIME type check
	// this handler would claim all files. It gets several files at once, e.g. when a folder is opened.
	enabled: (nodes) => getHandlers().has(PDF_HANDLER_ID) && nodes.every((node) => MIME_TYPES.includes(node.mime)),
	// Only when an email is opened, so that this script, which runs on every page, does not load Vue and the view.
	onInit: async () => {
		await import('./defineEmailViewElement36AndLater.ts')
	},
})
