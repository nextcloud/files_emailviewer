<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<template>
	<EmailView
		:source="src"
		:mime="fileInfo?.mime"
		:basename="fileInfo?.basename ?? ''"
		:isDownloadHidden="fileInfo?.hideDownload === true"
		@loaded="emit('loaded')" />
</template>

<script setup lang="ts">
import type { ViewerFileInfo } from '../types/Viewer.ts'

import { computed } from 'vue'
import EmailView from './EmailView.vue'

// The view for the Viewer app of Nextcloud 35 and older, which renders it through src/EmailViewVue2Adapter.ts.

// The class and style of the custom element would otherwise fall through to the view and override its size.
defineOptions({ inheritAttrs: false })

const props = defineProps<{
	/** files of the Viewer app, see its Mime mixin */
	fileList: ViewerFileInfo[]
	/** id of the file in `fileList` to show */
	fileid: number
	/** URL of the file to show */
	src: string
}>()

const emit = defineEmits<{
	/** the PDF is shown, or the error is */
	loaded: []
}>()

// Undefined if the Viewer app passes no file with the id, which src/views/EmailView.vue shows as error.
const fileInfo = computed(() => props.fileList.find((fileInfo) => fileInfo.fileid === props.fileid))
</script>
