/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { createAppConfig } from '@nextcloud/vite-config'
import { readFileSync } from 'node:fs'

// the languages of the PDF.js viewer that fetchPdfViewer.mts fetches, in lowercase, like "de" and "es-es"
const pdfViewerLanguages = Object.keys(JSON.parse(readFileSync('pdfjs-legacy-dist/web/locale/locale.json', 'utf8')))

export default createAppConfig({
	'init-35-and-before': 'src/init-35-and-before.js',
	'init-36-and-later': 'src/init-36-and-later.ts',
	// the script of the render page, see lib/Controller/PageController.php
	'render-frame': 'src/render-frame.ts',
	// the script of the page of the PDF.js viewer, see generatePdfViewerPage.mts
	'pdf-viewer-page': 'src/pdf-viewer-page.ts',
}, {
	config: {
		define: {
			PDF_VIEWER_LANGUAGES: JSON.stringify(pdfViewerLanguages),
		},
	},
})
