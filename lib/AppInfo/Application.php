<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2024 Hamza Mahjoubi <hamza.mahjoubi221@proton.me>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\Files_EmailViewer\AppInfo;

use OCA\Files_EmailViewer\Listeners\PdfViewerCspListener;
use OCA\Files_EmailViewer\Listeners\RegisterViewerHandler35AndBeforeListener;
use OCA\Files_EmailViewer\Listeners\RegisterViewerHandler36AndLaterListener;
use OCA\Viewer\Event\LoadViewer;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\IConfig;
use OCP\Security\CSP\AddContentSecurityPolicyEvent;
use OCP\Server;

class Application extends App implements IBootstrap {
	public const APP_ID = 'files_emailviewer';

	public function __construct() {
		parent::__construct(self::APP_ID);
	}

	public function register(IRegistrationContext $context): void {
		// `ServerVersion` is only available from Nextcloud 31 and `Util::getVersion` is deprecated since then.
		$is35AndBefore = version_compare(Server::get(IConfig::class)->getSystemValueString('version'), '36', '<');
		if ($is35AndBefore) {
			// The Viewer app, which loads the scripts of its handlers when it is used.
			// Lower priority than the listener of the Viewer app, as init scripts run in the order they are added
			// and the one of the Viewer app creates `OCA.Viewer`.
			$context->registerEventListener(LoadViewer::class, RegisterViewerHandler35AndBeforeListener::class, -10);
		} else {
			// The viewer of the server, which is on every page.
			$context->registerEventListener(BeforeTemplateRenderedEvent::class, RegisterViewerHandler36AndLaterListener::class);
		}
		$context->registerEventListener(BeforeTemplateRenderedEvent::class, PdfViewerCspListener::class);
		$context->registerEventListener(AddContentSecurityPolicyEvent::class, PdfViewerCspListener::class);
	}

	public function boot(IBootContext $context): void {
		// TODO: Implement boot() method.
	}
}
