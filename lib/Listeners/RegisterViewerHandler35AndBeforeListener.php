<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2024 Daniel Kesselberg <mail@danielkesselberg.de>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\Files_EmailViewer\Listeners;

use OCA\Files_EmailViewer\AppInfo\Application;
use OCA\Viewer\Event\LoadViewer;
use OCP\App\IAppManager;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * Registers the handler for emails with the Viewer app of Nextcloud 35 and older.
 *
 * @template-implements IEventListener<LoadViewer|Event>
 */
class RegisterViewerHandler35AndBeforeListener implements IEventListener {
	public function __construct(
		private IAppManager $appManager,
	) {
	}

	#[\Override]
	public function handle(Event $event): void {
		if (!$event instanceof LoadViewer) {
			return;
		}
		// The PDF viewer shows the email, without it the Files app downloads emails.
		if (!$this->appManager->isEnabledForUser('files_pdfviewer')) {
			return;
		}
		// An init script, as it has to run before the scripts of the Files app.
		// The Files app asks the Viewer app only once per file whether it can open it, when it lists the file.
		Util::addInitScript(Application::APP_ID, 'files_emailviewer-init-35-and-before');
	}
}
