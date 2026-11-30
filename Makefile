# SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
# SPDX-License-Identifier: AGPL-3.0-or-later

app_name=files_emailviewer

project_dir=$(CURDIR)/../$(app_name)
build_dir=$(CURDIR)/build/artifacts
source_dir=$(build_dir)/$(app_name)
package_name=$(app_name)
version+=main

clean-build:
	rm -rf $(build_dir)
	mkdir -p $(source_dir)

appstore: clean-build
	rsync -a \
	--exclude=.eslintrc.js \
	--exclude=.git \
	--exclude=.git-blame-ignore-revs \
	--exclude=.gitattributes \
	--exclude=.github \
	--exclude=.gitignore \
	--exclude=.l10nignore \
	--exclude=.php-cs-fixer.cache \
	--exclude=.php-cs-fixer.dist.php \
	--exclude=.tx \
	--exclude=Makefile \
	--exclude=README.md \
	--exclude=/build \
	--exclude=fetchPdfViewer.mts \
	--exclude=generatePdfViewerPage.mts \
	--exclude=node_modules \
	--exclude=/pdfjs-legacy-dist/build/*.map \
	--exclude=/pdfjs-legacy-dist/build/pdf.sandbox.mjs \
	--exclude=/pdfjs-legacy-dist/web/*.map \
	--exclude=/pdfjs-legacy-dist/web/compressed.tracemonkey-pldi-09.pdf \
	--exclude=/pdfjs-legacy-dist/web/debugger.css \
	--exclude=/pdfjs-legacy-dist/web/debugger.mjs \
	--exclude=/pdfjs-legacy-dist/web/viewer.html \
	--exclude=psalm.xml \
	--exclude=src \
	--exclude=stylelint.config.js \
	--exclude=tests \
	--exclude=vendor-bin \
	--exclude=vendor/bin \
	--exclude=vite.config.mts \
	$(project_dir)/ $(source_dir)
	tar -czf $(build_dir)/$(app_name).tar.gz -C $(build_dir) $(app_name)
