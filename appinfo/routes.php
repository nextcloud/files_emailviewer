<?php

declare(strict_types=1);

// SPDX-FileCopyrightText: Hamza Mahjoubi <hamza.mahjoubi221@proton.me>
// SPDX-License-Identifier: AGPL-3.0-or-later

return ['routes' => [
	['name' => 'page#getRenderFramePage', 'url' => '/render-frame-page', 'verb' => 'GET'],
	['name' => 'page#getPdfViewerPage', 'url' => '/pdf-viewer-page', 'verb' => 'GET'],
]];
