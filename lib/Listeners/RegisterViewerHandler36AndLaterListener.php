<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\Files_EmailViewer\Listeners;

use OCA\Files_EmailViewer\AppInfo\Application;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * Registers the handler for the viewer of Nextcloud 36 and up, see src/init-36-and-later.ts.
 * The viewer is on every page, so the handler is too.
 * Nextcloud 35 and older register it with the Viewer app, see RegisterViewerHandler35AndBeforeListener.
 *
 * @template-implements IEventListener<BeforeTemplateRenderedEvent|Event>
 */
class RegisterViewerHandler36AndLaterListener implements IEventListener {
	#[\Override]
	public function handle(Event $event): void {
		if (!$event instanceof BeforeTemplateRenderedEvent) {
			return;
		}
		$response = $event->getResponse();
		// The error page does not open files.
		if ($response->getRenderAs() === TemplateResponse::RENDER_AS_ERROR) {
			return;
		}
		// The pages of this app, the render page and the page of the PDF.js viewer, do not open files.
		if ($response->getApp() === Application::APP_ID) {
			return;
		}
		Util::addInitScript(Application::APP_ID, 'files_emailviewer-init-36-and-later');
	}
}
