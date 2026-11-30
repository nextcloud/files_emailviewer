<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<template>
	<EmailView
		:source="src"
		:mime="fileInfo?.mime"
		:showPdf="showPdf"
		@loaded="emit('loaded')" />
</template>

<script setup lang="ts">
import type { ViewerFileInfo, ViewerService } from '../types/Viewer.ts'

import { computed } from 'vue'
import EmailView from './EmailView.vue'
import { PDF_HANDLER_ID } from '../model/HandlerId.ts'
import { PDF_MIME_TYPE } from '../model/MimeType.ts'

// The view for the Viewer app of Nextcloud 35 and older, which renders it through src/EmailViewVue2Adapter.ts.
const props = defineProps<{
	/** files of the Viewer app, see its Mime mixin */
	fileList: ViewerFileInfo[]
	/** id of the file in `fileList` to show */
	fileid: number
	/** URL of the file to show */
	src: string
}>()

const emit = defineEmits<{
	/** the PDF is opened, or the error is shown */
	loaded: []
}>()

// Undefined if the Viewer app passes no file with the id, which src/views/EmailView.vue shows as error.
const fileInfo = computed(() => props.fileList.find((fileInfo) => fileInfo.fileid === props.fileid))

/**
 * @return the service of the Viewer app
 */
function getViewer(): ViewerService {
	return (window as unknown as { OCA: { Viewer: ViewerService } }).OCA.Viewer
}

/**
 * Shows the PDF with the Viewer app of Nextcloud 35 and older.
 *
 * @param pdf the email as PDF
 */
function showPdf(pdf: Blob): void {
	// defined, as src/views/EmailView.vue converts the email only with its MIME type
	const emailFileInfo = fileInfo.value!
	const pdfBlobUrl = URL.createObjectURL(pdf)
	const fileInfoPDF = {
		filename: emailFileInfo.filename,
		source: pdfBlobUrl,
		basename: emailFileInfo.basename,
		mime: PDF_MIME_TYPE,
		etag: 'fixme',
		hasPreview: false,
		fileid: emailFileInfo.fileid,
	}

	// openWith replaces the callbacks of whoever opened the viewer, like the Files app
	const viewer = getViewer()
	const previousOnClose = viewer.onClose
	viewer.openWith(PDF_HANDLER_ID, {
		fileInfo: fileInfoPDF,
		list: [fileInfoPDF],
		onClose() {
			URL.revokeObjectURL(pdfBlobUrl)
			previousOnClose()
		},
	})
}
</script>
