/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { defineCustomElement } from 'vue'
import EmailView from './views/EmailView.vue'

/**
 * Tag name of the custom element of src/views/EmailView.vue.
 * Prefixed with the app id, because the registry of custom elements is shared by all apps on the page.
 */
const EMAIL_VIEW_TAG_NAME = 'files_emailviewer-email-view'

/**
 * Defines the custom element of src/views/EmailView.vue, unless it is already defined.
 *
 * @return the tag name of the custom element
 */
export function defineEmailViewElement(): string {
	if (window.customElements.get(EMAIL_VIEW_TAG_NAME) === undefined) {
		// without a shadow root, so that the styles of Nextcloud apply inside
		window.customElements.define(EMAIL_VIEW_TAG_NAME, defineCustomElement(EmailView, { shadowRoot: false }))
	}
	return EMAIL_VIEW_TAG_NAME
}
