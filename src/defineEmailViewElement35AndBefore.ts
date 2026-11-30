/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { defineCustomElement } from 'vue'
import EmailView35AndBefore from './views/EmailView35AndBefore.vue'
import { EMAIL_VIEW_35_AND_BEFORE_ELEMENT_NAME } from './emailViewElementName.ts'

// Imported by src/EmailViewVue2Adapter.ts when an email is opened.
if (window.customElements.get(EMAIL_VIEW_35_AND_BEFORE_ELEMENT_NAME) === undefined) {
	// without a shadow root, so that the styles of Nextcloud apply inside
	window.customElements.define(EMAIL_VIEW_35_AND_BEFORE_ELEMENT_NAME, defineCustomElement(EmailView35AndBefore, { shadowRoot: false }))
}
