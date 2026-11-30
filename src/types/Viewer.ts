/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/** file as the Viewer app passes it to the view of a handler */
export interface ViewerFileInfo {
	fileid: number
	basename: string
	mime: string
	/** whether the share of the file hides its download */
	hideDownload?: boolean
}
