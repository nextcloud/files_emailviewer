<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<template>
	<div v-if="error !== null" style="display: flex; align-items: center; justify-content: center; height: 100%; padding: 0 16px;">
		<NcNoteCard type="error" :heading="t('files_emailviewer', 'The email cannot be shown')">
			{{ t('files_emailviewer', 'The file might be damaged or in a format that is not supported.') }}
		</NcNoteCard>
	</div>
</template>

<script setup lang="ts">
import { t } from '@nextcloud/l10n'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import { convertMailToPdf } from '../util/convert.ts'
import { logger } from '../util/logger.ts'

// Shared by src/views/EmailView35AndBefore.vue and src/views/EmailView36AndLater.vue,
// which differ only in how they get the file and show the PDF.
const props = defineProps<{
	/** URL of the email file */
	source: string
	/** MIME type of the email file, undefined if the file is not known, which is shown as error */
	mime: string | undefined
	/** shows the email as PDF, with the viewer of the Nextcloud version */
	showPdf: (pdf: Blob) => Promise<void> | void
}>()

const emit = defineEmits<{
	/** the PDF is opened, or the error is shown */
	loaded: []
}>()

const error = ref<unknown>(null)
let isUnmounted = false

onMounted(async () => {
	try {
		const mime = props.mime
		if (mime === undefined) {
			throw new Error('The file to show is not known')
		}
		const mail = await loadEmail(props.source)
		if (isUnmounted) {
			return
		}
		const pdf = await convertMailToPdf(mail, mime)
		if (isUnmounted) {
			return
		}
		await props.showPdf(pdf)
	} catch (caught) {
		logger.error('Converting the email failed', { error: caught })
		error.value = caught
	} finally {
		emit('loaded')
	}
})

onBeforeUnmount(() => {
	isUnmounted = true
})

/**
 * @param url URL of the email file
 * @return the email file
 */
async function loadEmail(url: string): Promise<ArrayBuffer> {
	const response = await fetch(url)
	if (!response.ok) {
		throw new Error(`Loading the email failed with status ${response.status}`)
	}
	return response.arrayBuffer()
}
</script>
