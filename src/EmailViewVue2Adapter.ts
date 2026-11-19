/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { ViewerFileInfo } from './types/Viewer.ts'

/** what the Mime mixin of the Viewer app adds to the component of a handler */
interface ViewerMimeMixin {
	fileList: ViewerFileInfo[]
	fileid: number
	src: string
	doneLoading: () => void
}

/** the part of a Vue 2 instance that is used, with the event the Viewer listens to for failures */
interface Vue2Instance {
	$emit: (event: 'error', error: unknown) => void
}

interface EmailViewVue2AdapterData {
	/** tag name of the custom element, null until the element is defined */
	tagName: string | null
}

/** `createElement` of Vue 2, which the Viewer app passes to `render` */
type CreateElement = (tag: string, data?: object) => unknown

type EmailViewVue2AdapterInstance = Vue2Instance & ViewerMimeMixin & EmailViewVue2AdapterData

/**
 * Component of the handler for the Viewer app, which renders it with its own Vue 2.
 * Shows the email with the Vue 3 custom element of src/views/EmailView.vue.
 */
export default {
	name: 'EmailViewVue2Adapter',

	data(): EmailViewVue2AdapterData {
		return {
			tagName: null,
		}
	},

	async created(this: EmailViewVue2AdapterInstance): Promise<void> {
		try {
			// imported only here, so that Vue 3 and the view load when an email is opened
			const { defineEmailViewElement } = await import('./defineEmailViewElement.ts')
			this.tagName = defineEmailViewElement()
		} catch (error) {
			// not the logger of src/util/logger.ts, which would add its dependencies to the script on every page
			// eslint-disable-next-line no-console
			console.error('[files_emailviewer] Loading the email view failed', error)
			// the Viewer then shows its error for the file instead of this component
			this.$emit('error', error)
		}
	},

	render(this: EmailViewVue2AdapterInstance, createElement: CreateElement): unknown {
		// rendered only once defined, so that the element is created with its class and not as an unknown element
		if (this.tagName === null) {
			return null
		}
		return createElement(this.tagName, {
			// properties instead of attributes, so that the list of files is passed as it is
			domProps: {
				fileList: this.fileList,
				fileid: this.fileid,
				src: this.src,
			},
			on: {
				loaded: () => this.doneLoading(),
			},
		})
	},
}
