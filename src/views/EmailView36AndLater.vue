<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<template>
	<EmailView
		:source="file.encodedSource"
		:mime="file.mime"
		:showPdf="showPdf"
		@loaded="emit('loaded')" />
</template>

<script setup lang="ts">
import type { IFile } from '@nextcloud/files'

import { File, Permission } from '@nextcloud/files'
import { getViewer } from '@nextcloud/viewer'
import EmailView from './EmailView.vue'
import { PDF_HANDLER_ID } from '../model/HandlerId.ts'
import { PDF_MIME_TYPE } from '../model/MimeType.ts'

// The view for the viewer of Nextcloud 36 and up, see src/init-36-and-later.ts.
const props = defineProps<{
	/** the file to show */
	file: IFile
}>()

const emit = defineEmits<{
	/** the PDF is opened, or the error is shown */
	loaded: []
}>()

/**
 * Shows the PDF with the viewer of Nextcloud 36 and up.
 *
 * @param pdf the email as PDF
 */
async function showPdf(pdf: Blob): Promise<void> {
	const pdfBlobUrl = URL.createObjectURL(pdf)
	try {
		const placeholderFile = new File({
			source: `${props.file.source}.pdf`,
			root: props.file.root,
			displayname: props.file.displayname,
			mime: PDF_MIME_TYPE,
			owner: props.file.owner,
			permissions: Permission.READ,
		})
		// XXX overrides sources as `IFile` does not support blob URLs.
		const pdfFile: File = Object.create(placeholderFile, {
			source: { get: () => pdfBlobUrl },
			encodedSource: { get: () => pdfBlobUrl },
		})
		// Without the sidebar, as the PDF is not a file of Nextcloud.
		const session = await getViewer().open([pdfFile], pdfFile, { enableSidebar: false }, PDF_HANDLER_ID)
		session.addEventListener('close', () => URL.revokeObjectURL(pdfBlobUrl), { once: true })
	} catch (caught) {
		URL.revokeObjectURL(pdfBlobUrl)
		throw caught
	}
}
</script>
