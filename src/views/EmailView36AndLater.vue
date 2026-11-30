<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<template>
	<EmailView
		:source="file.encodedSource"
		:mime="file.mime"
		:basename="file.basename"
		:isDownloadHidden="isDownloadHidden"
		@loaded="emit('loaded')" />
</template>

<script setup lang="ts">
import type { IFile } from '@nextcloud/files'

import { computed } from 'vue'
import EmailView from './EmailView.vue'

// The view for the viewer of Nextcloud 36 and up, see src/init-36-and-later.ts.

// The class and style of the custom element would otherwise fall through to the view and override its size.
defineOptions({ inheritAttrs: false })

const props = defineProps<{
	/** the file to show */
	file: IFile
}>()

const emit = defineEmits<{
	/** the PDF is shown, or the error is */
	loaded: []
}>()

// Like `isDownloadHidden` of files_pdfviewer, as the DAV property is a boolean or a string, depending on who built the node.
// See https://github.com/nextcloud/files_pdfviewer/blob/4fb2825a62b6ef4d77c7f487d511ad7b567d5d2b/src/utils/downloadRestrictions.js
const isDownloadHidden = computed(() => {
	const hidden = props.file.attributes?.['hide-download']
	return hidden === true || hidden === 'true'
})
</script>

<style>
/* Custom elements are inline by default, and the view is positioned and sized against this box, like the one of files_pdfviewer. */
files_emailviewer-email-view-36-and-later {
	display: block;
	position: relative;
	width: 100%;
	height: 100%;
}
</style>
