/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Apart from the views, so that the scripts registering them do not load Vue and the views.
// Prefixed with the app id, because the registry of custom elements is shared by all apps on the page.

/** name of the custom element of src/views/EmailView35AndBefore.vue, see src/defineEmailViewElement35AndBefore.ts */
export const EMAIL_VIEW_35_AND_BEFORE_ELEMENT_NAME = 'files_emailviewer-email-view-35-and-before'

/** name of the custom element of src/views/EmailView36AndLater.vue, see src/defineEmailViewElement36AndLater.ts */
export const EMAIL_VIEW_36_AND_LATER_ELEMENT_NAME = 'files_emailviewer-email-view-36-and-later'
