/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/*
 * Runs in the page of the PDF.js viewer before the viewer, see templates/pdf-viewer-page.php.
 * The page is only for the frame of src/views/EmailView.vue, which passes the PDF itself.
 */

import { generateUrl } from '@nextcloud/router'

// Like files_pdfviewer, so that the viewer is not used as a page of its own.
if (window.parent === window) {
	window.location.replace(generateUrl('/'))
}

// Without the parameters, the viewer does not open a file of the URL, like with `?file=`.
window.history.replaceState(null, '', window.location.pathname)
