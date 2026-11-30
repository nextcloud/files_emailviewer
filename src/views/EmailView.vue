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
	<div v-else-if="pdf !== null" class="email-view__pdf-viewer">
		<iframe
			ref="frame"
			:src="PDF_VIEWER_PAGE_URL"
			:title="t('files_emailviewer', 'Email as PDF')"
			class="email-view__pdf-viewer-frame" />
	</div>
</template>

<script setup lang="ts">
import { getLanguage, t } from '@nextcloud/l10n'
import { generateFilePath, generateUrl } from '@nextcloud/router'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import NcNoteCard from '@nextcloud/vue/components/NcNoteCard'
import { convertMailToPdf } from '../util/convert.ts'
import { logger } from '../util/logger.ts'
import { getPdfViewerLanguage } from '../util/pdfViewerLanguage.ts'

/** the part of `PDFViewerApplication` of the PDF.js viewer that is used here */
interface PdfViewerApplication {
	initializedPromise: Promise<void>
	downloadManager: unknown
	open(args: { data: Uint8Array, filename: string }): Promise<void>
}

/** the window of the page of the PDF.js viewer, see lib/Controller/PageController.php */
interface PdfViewerWindow extends Window {
	PDFViewerApplication: PdfViewerApplication
	PDFViewerApplicationOptions: { setAll(options: Record<string, unknown>): void }
	Uint8Array: Uint8ArrayConstructor
}

// Shared by src/views/EmailView35AndBefore.vue and src/views/EmailView36AndLater.vue,
// which differ only in how they get the file from the viewer.
const props = defineProps<{
	/** URL of the email file */
	source: string
	/** MIME type of the email file, undefined if the file is not known, which is shown as error */
	mime: string | undefined
	/** name of the email file, for the name of a download of the PDF */
	basename: string
	/** whether the share of the file hides its download, which hides the download and printing of the PDF */
	isDownloadHidden: boolean
}>()

const emit = defineEmits<{
	/** the PDF is shown, or the error is */
	loaded: []
}>()

const PDF_VIEWER_PAGE_URL = generateUrl('/apps/files_emailviewer/pdf-viewer-page')
/** the release of PDF.js that fetchPdfViewer.mts fetches */
const PDFJS_URL = generateFilePath('files_emailviewer', '', 'pdfjs-legacy-dist/')

const error = ref<unknown>(null)
const pdf = ref<Blob | null>(null)
const frame = useTemplateRef<HTMLIFrameElement>('frame')
let isUnmounted = false

onMounted(async () => {
	// The viewer dispatches it on the document of its parent, before it initializes.
	document.addEventListener('webviewerloaded', onPdfViewerLoaded)
	try {
		const mime = props.mime
		if (mime === undefined) {
			throw new Error('The file to show is not known')
		}
		const mail = await loadEmail(props.source)
		if (isUnmounted) {
			return
		}
		const converted = await convertMailToPdf(mail, mime)
		if (isUnmounted) {
			return
		}
		// The render frame created the Blob and is removed, so reading the Blob later would never finish.
		// The frame of the viewer opens it, see onPdfViewerLoaded.
		pdf.value = new Blob([converted], { type: converted.type })
	} catch (caught) {
		logger.error('Converting the email failed', { error: caught })
		error.value = caught
		emit('loaded')
	}
})

onBeforeUnmount(() => {
	isUnmounted = true
	document.removeEventListener('webviewerloaded', onPdfViewerLoaded)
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

/**
 * Configures the PDF.js viewer before it initializes, and opens the PDF once it has.
 *
 * @param event `webviewerloaded` of the PDF.js viewer
 */
async function onPdfViewerLoaded(event: Event): Promise<void> {
	const viewerWindow = frame.value?.contentWindow as PdfViewerWindow | null | undefined
	if (!viewerWindow) {
		return
	}
	// other viewers, like the one of files_pdfviewer, dispatch it on this document too
	if ((event as CustomEvent<{ source: Window }>).detail?.source !== viewerWindow) {
		return
	}
	const language = getPdfViewerLanguage(getLanguage(), PDF_VIEWER_LANGUAGES)
	viewerWindow.PDFViewerApplicationOptions.setAll({
		// The defaults are relative to the page, which is not in the folder of the viewer.
		// with a cache buster, like the scripts of the page
		workerSrc: `${PDFJS_URL}build/pdf.worker.mjs?v=${appVersion}`,
		rendererSrc: `${PDFJS_URL}build/pdf.renderer.mjs?v=${appVersion}`,
		cMapUrl: `${PDFJS_URL}web/cmaps/`,
		iccUrl: `${PDFJS_URL}web/iccs/`,
		standardFontDataUrl: `${PDFJS_URL}web/standard_fonts/`,
		wasmUrl: `${PDFJS_URL}web/wasm/`,
		imageResourcesPath: `${PDFJS_URL}web/images/`,
		// without the example PDF of PDF.js
		defaultUrl: '',
		// so that preferences of the browser storage do not override these options
		disablePreferences: true,
		// view only, without editing annotations
		annotationEditorMode: -1,
		// The PDF of the email has no scripts, so the sandbox for them (pdf.sandbox.mjs) is not needed.
		enableScripting: false,
		// LinkTarget.BLANK, so that links of the email open in a new tab instead of in the frame
		externalLinkTarget: 2,
		// hides the print buttons, and does not print with Ctrl+P either
		supportsPrinting: !props.isDownloadHidden,
		// without, the viewer takes the language of the browser
		...(language === undefined ? {} : { localeProperties: { lang: language } }),
	})

	const application = viewerWindow.PDFViewerApplication
	try {
		await application.initializedPromise
		// The viewer shows the email, not other files. With the class of the viewer, which hides it.
		viewerWindow.document.getElementById('secondaryOpenFile')?.classList.add('hidden')
		if (props.isDownloadHidden) {
			// Without it, the viewer neither downloads nor saves, not even with Ctrl+S.
			application.downloadManager = null
			for (const id of ['downloadButton', 'secondaryDownload']) {
				viewerWindow.document.getElementById(id)?.classList.add('hidden')
			}
		}
		// in the array type of the frame, as the viewer may check for it with `instanceof`
		const data = new viewerWindow.Uint8Array(await pdf.value!.arrayBuffer())
		// the name of a download
		await application.open({ data, filename: `${props.basename}.pdf` })
		// so that the keyboard works in the viewer right away
		frame.value?.focus()
	} catch (caught) {
		logger.error('Opening the PDF in the viewer failed', { error: caught })
		error.value = caught
	} finally {
		// only now, so that the viewer shows that it loads until the PDF is shown
		emit('loaded')
	}
}
</script>

<style>
.email-view__pdf-viewer {
	position: absolute;
	/* below the header of the viewer */
	top: 0;
	/* Otherwise it starts where it would be without the absolute position, which the Viewer app centers on public share pages. */
	inset-inline-start: 0;
	width: 100%;
	/* The added height covers the full modal content. It is not related to the header itself,
	 * but to the "bottom" of ".modal-container" in the viewer, which happens to use the header height. */
	height: calc(100% + var(--header-height));
}

.email-view__pdf-viewer-frame {
	display: block;
	width: 100%;
	height: 100%;
	border: none;
}
</style>
