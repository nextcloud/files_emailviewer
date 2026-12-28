/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { execFile } from 'child_process'
import { readFile } from 'fs/promises'
import { promisify } from 'util'

const SERVER_REPOSITORY = 'https://github.com/nextcloud/server'

/**
 * Get the min and max Nextcloud version supported by the app.
 */
export async function getSupportedVersionRange(): Promise<{ min: number, max: number }> {
	const appinfo = await readFile('appinfo/info.xml', 'utf-8')
	const match = appinfo.match(/<nextcloud min-version="(\d+)" max-version="(\d+)" \/>/)
	if (!match) {
		throw new Error('Could not find min-version and max-version of nextcloud in appinfo/info.xml')
	}
	return { min: Number(match[1]), max: Number(match[2]) }
}

/**
 * Get the server branch to test a Nextcloud version against.
 *
 * @param version - The Nextcloud major version
 */
export async function getBranchForVersion(version: number): Promise<string> {
	const branch = `stable${version}`
	if (await isServerBranch(branch)) {
		return branch
	}
	// The highest version is developed on master until its stable branch is created.
	const { max } = await getSupportedVersionRange()
	if (version === max) {
		return 'master'
	}
	throw new Error(`The server has no branch ${branch} to test Nextcloud ${version} against`)
}

/**
 * @param branch - The name of the branch
 * @return whether the server repository has the branch
 */
async function isServerBranch(branch: string): Promise<boolean> {
	try {
		await promisify(execFile)('git', ['ls-remote', '--exit-code', '--heads', SERVER_REPOSITORY, `refs/heads/${branch}`])
		return true
	} catch (error) {
		// `--exit-code` exits with 2 when no branch matches.
		if ((error as { code?: unknown }).code === 2) {
			return false
		}
		throw error
	}
}
