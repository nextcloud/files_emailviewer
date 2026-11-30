<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2024 Daniel Kesselberg <mail@danielkesselberg.de>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\Files_EmailViewer\Listeners;

use OCA\Files_EmailViewer\AppInfo\Application;
use OCA\Viewer\Event\LoadViewer;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * @template-implements IEventListener<LoadViewer|Event>
 */
class RegisterViewerHandler35AndBeforeListener implements IEventListener {
	public function handle(Event $event): void {
		if ($event instanceof LoadViewer) {
			Util::addScript(
				Application::APP_ID,
				'files_emailviewer-init-35-and-before',
				// after the script of the Viewer, as it registers the handler at `OCA.Viewer`
				'viewer'
			);
		}
	}
}
