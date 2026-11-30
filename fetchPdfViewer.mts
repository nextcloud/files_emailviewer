/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/*
 * Fetches the release of PDF.js with the default viewer, of the version of pdfjs-dist, to pdfjs-legacy-dist/.
 * Runs as `postinstall`. generatePdfViewerPage.mts derives the page of the viewer from it.
 */

import AdmZip from 'adm-zip'
import { readFile, rm } from 'node:fs/promises'

const RELEASE_DIRECTORY = 'pdfjs-legacy-dist'

const { version } = JSON.parse(await readFile('node_modules/pdfjs-dist/package.json', 'utf8'))
const url = `https://github.com/mozilla/pdf.js/releases/download/v${version}/pdfjs-${version}-legacy-dist.zip`
const response = await fetch(url)
if (!response.ok) {
	throw new Error(`Downloading ${url} failed with status ${response.status}`)
}

const zip = new AdmZip(Buffer.from(await response.arrayBuffer()))
await rm(RELEASE_DIRECTORY, { recursive: true, force: true })
zip.extractAllTo(RELEASE_DIRECTORY)
