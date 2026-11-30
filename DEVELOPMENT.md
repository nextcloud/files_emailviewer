<!--
SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->

# Development

## Building the app

```sh
npm ci
npm run build
```

### Updating PDF.js

1. Update `pdfjs-dist` in `package.json`.
2. Run `npm install`, which fetches the release of the new version.
3. Run `npm run generate:pdf-viewer-page`, review the changes of `templates/pdf-viewer-page.php`, and commit it.

## How an email is rendered

Email Viewer converts an email to a PDF in the browser and shows the PDF in the default viewer of PDF.js.
It has five steps:

1. **Extract**: reads the body, metadata and attachments of the email.
2. **Transform**: sanitizes the HTML body and embeds its inline images.
3. **Present**: adds a header with the metadata and a list of the attachments.
4. **Render**: lays the email out and draws it into a PDF with SnapDOM, in a separate render page.
5. **Show**: shows the PDF in the viewer of PDF.js, in a separate page of the app, `templates/pdf-viewer-page.php`.

## Tests

```sh
# unit tests with Vitest, `*.test.ts`
npm test
# browser tests with Playwright in Chromium, `*.browser.test.ts`,
# recommended in the official Playwright Docker image like in the CI, as the rendered PDFs depend on the browser and the fonts
docker run -it --rm --ipc=host -v "$PWD:/work" -w /work \
	"mcr.microsoft.com/playwright:v$(node -p "require('@playwright/test/package.json').version")-resolute" \
	npm run test:browser
# after an intended change of the rendering, to update the PDFs in tests/fixtures/rendering-snapshots, in the same way
docker run -it --rm --ipc=host -v "$PWD:/work" -w /work \
	"mcr.microsoft.com/playwright:v$(node -p "require('@playwright/test/package.json').version")-resolute" \
	npm run test:browser -- --update-snapshots
# or without Docker, where PDFs with images might differ from the snapshots
npx playwright install chromium
npm run test:browser
# end-to-end tests with Playwright against Nextcloud in Docker, `tests/javascript/e2e/*.spec.ts`
npx playwright install chromium firefox webkit
npm run test:e2e
```

### End-to-end tests

`npm run test:e2e` starts Nextcloud in a Docker container.

By default, the tests run against the highest Nextcloud version in `appinfo/info.xml`.
To choose a server branch, or to run the tests against several versions one after the other:

```sh
NEXTCLOUD_BRANCH=stable28 npm run test:e2e
# the lowest, the highest, both, or all versions in appinfo/info.xml
npm run test:e2e:min
npm run test:e2e:max
npm run test:e2e:min-max
npm run test:e2e:all
```

Arguments after `--` go to Playwright, for example to debug in the UI mode on a remote machine:

```sh
NEXTCLOUD_BRANCH=stable28 npm run test:e2e -- --ui-host=0.0.0.0 --ui-port=8080
```

Most test cases are written declaratively in YAML files, without code:

- `tests/fixtures/extract/*.yaml`: emails and what is extracted from them.
  An email is either written out as `.eml` source, or is an `.msg` file in `tests/fixtures/parsing-examples`.
- `tests/fixtures/transform/*.yaml`: HTML and how it looks after sanitizing.

The rendering test cases are plain files in `tests/fixtures/rendering-examples`: emails and HTML pages.
Each one is rendered to a PDF and compared with its snapshot in `tests/fixtures/rendering-snapshots`.

To add a test case, add an entry to a YAML file or a file to `tests/fixtures/rendering-examples`.

## Security

Emails are untrusted. Attacks and their mitigations:

- **Cross-site scripting**
  - DOMPurify removes scripts and event handlers.
  - The Content Security Policy of the render page only allows its own script.
  - The email frame is sandboxed without `allow-scripts`.
- **HTTP leaks**
  - URLs in `src`, `background` and `poster` are emptied, except `data:` URLs and inline attachments.
  - `<style>` elements are removed.
  - The Content Security Policy blocks all other external resources.
- **Harmful links**
  - Only `http:`, `https:` and `mailto:` links are kept.
- **Submitting data**
  - Forms are removed, and the Content Security Policy blocks form submissions.
