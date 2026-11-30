/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { describe, expect, it } from 'vitest'
import { getPdfViewerLanguage } from './pdfViewerLanguage.ts'

/** some languages of locale.json of the PDF.js viewer */
const SUPPORTED_LANGUAGES = ['de', 'en-gb', 'en-us', 'es-ar', 'es-es', 'pt-br', 'pt-pt', 'zh-cn', 'zh-tw']

describe('getPdfViewerLanguage', () => {
	it.each([
		// as it is
		['de', 'de'],
		['pt-BR', 'pt-BR'],
		['en-GB', 'en-GB'],
		// without the region, which the viewer takes with its main region
		['de-DE', 'de'],
		['es-419', 'es'],
		['en', 'en'],
		['zh-HK', 'zh'],
	])('takes %s as %s', (language, expected) => {
		expect(getPdfViewerLanguage(language, SUPPORTED_LANGUAGES)).toBe(expected)
	})

	it('leaves a language that the viewer does not have to the browser', () => {
		expect(getPdfViewerLanguage('lb', SUPPORTED_LANGUAGES)).toBeUndefined()
	})
})
