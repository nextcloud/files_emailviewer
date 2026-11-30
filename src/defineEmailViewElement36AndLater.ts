/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { defineCustomElement } from 'vue'
import EmailView36AndLater from './views/EmailView36AndLater.vue'
import { EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME } from './emailViewElementName.ts'

// Imported by the handler in src/init-36-and-later.ts when an email is opened.
if (window.customElements.get(EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME) === undefined) {
	// without a shadow root, so that the styles of Nextcloud apply inside
	window.customElements.define(EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME, defineCustomElement(EmailView36AndLater, { shadowRoot: false }))
}
