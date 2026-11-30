/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * The language for the PDF.js viewer, which falls back to English for a language that it does not have.
 * The viewer takes a language with a region that it does not have, like "es-419", as the language without the region,
 * and that, like "es", as the language with its main region, like "es-ES".
 *
 * Inspired by `initializePDFViewerApplicationOptions` of files_pdfviewer,
 * see https://github.com/nextcloud/files_pdfviewer/blob/4fb2825a62b6ef4d77c7f487d511ad7b567d5d2b/src/views/PDFView.vue
 *
 * @param language language of Nextcloud, like "de-DE"
 * @param supportedLanguages languages of the viewer in lowercase, like "de" and "es-es", see vite.config.mts
 * @return the language, or undefined so that the viewer takes the language of the browser instead of English
 */
export function getPdfViewerLanguage(language: string, supportedLanguages: string[]): string | undefined {
	if (supportedLanguages.includes(language.toLowerCase())) {
		return language
	}
	// Without the region, which the viewer only tries if it has the language without the region.
	const baseLanguage = language.toLowerCase().split('-')[0]!
	if (supportedLanguages.some((supportedLanguage) => supportedLanguage.split('-')[0] === baseLanguage)) {
		return baseLanguage
	}
	return undefined
}
