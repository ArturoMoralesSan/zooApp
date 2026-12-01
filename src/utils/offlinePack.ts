import {
	Alert02Icon,
	Cards01Icon,
	Clock01Icon,
	CubeIcon,
	Image01Icon,
	CheckmarkCircle02Icon,
	CloudDownloadIcon,
	Download04Icon,
	HardDriveIcon,
	Refresh01Icon,
	WifiOff01Icon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react-native'

import type {
	PackFileStatus,
	PackStatus,
	SyncResult,
} from '@/services/packSync'
import type { Strings } from '@/i18n'
import colors from '@/theme/colors'
import type { PackKind } from '@/types/pack'

import { formatBytes } from './format'

export type PackSummaryKind =
	'unknown' | 'empty' | 'downloading' | 'ready' | 'pending' | 'noSpace'

export type PackSummary = {
	kind: PackSummaryKind
	text: string
	icon: IconSvgElement
	// Needs the user: nothing downloaded, updates or a problem.
	highlighted: boolean
}

// One line for the offline pack's state, shared by the ZooDeck card and the
// detail screen. The icon and the text carry the state, never color alone.
export function getPackSummary(s: Strings, status: PackStatus): PackSummary {
	if (status.activity === 'downloading') {
		return {
			kind: 'downloading',
			text: s.pack.downloadingPercent(Math.round(status.progress * 100)),
			icon: CloudDownloadIcon,
			highlighted: false,
		}
	}

	if (status.activity === 'noSpace') {
		return {
			kind: 'noSpace',
			text: s.pack.noSpace,
			icon: HardDriveIcon,
			highlighted: true,
		}
	}

	if (!status.hasManifest) {
		return {
			kind: 'unknown',
			text:
				status.activity === 'checking' ? s.pack.checking : s.pack.connectToSee,
			icon: WifiOff01Icon,
			highlighted: false,
		}
	}

	if (status.totalCount > 0 && status.doneCount === 0) {
		return {
			kind: 'empty',
			text: s.pack.downloadOnWifi(formatBytes(status.totalBytes)),
			icon: Download04Icon,
			highlighted: true,
		}
	}

	if (status.pendingCount === 0) {
		return {
			kind: 'ready',
			text: s.pack.ready,
			icon: CheckmarkCircle02Icon,
			highlighted: false,
		}
	}

	const size = formatBytes(status.pendingBytes)

	if (status.failedCount === status.pendingCount) {
		return {
			kind: 'pending',
			text: s.pack.filesFailed(status.failedCount),
			icon: Alert02Icon,
			highlighted: true,
		}
	}

	return {
		kind: 'pending',
		text:
			status.updateCount > 0
				? `${s.pack.updates(status.updateCount)} · ${size}`
				: `${s.pack.missingFiles(status.pendingCount)} · ${size}`,
		icon: status.updateCount > 0 ? Refresh01Icon : Download04Icon,
		highlighted: true,
	}
}

export const fileKindIcons: Record<PackKind, IconSvgElement> = {
	model: CubeIcon,
	card_image: Cards01Icon,
	thumbnail: Image01Icon,
}

export type PackStateInfo = {
	icon: IconSvgElement
	label: string
	color: string
	// Same color as a text class.
	text: string
}

// A file's state as icon, label and color (text says it, not color alone).
export function fileStateInfo(
	s: Strings,
	file: PackFileStatus,
	active: boolean,
): PackStateInfo {
	switch (file.state) {
		case 'done':
			return {
				icon: CheckmarkCircle02Icon,
				label: s.pack.downloaded,
				color: colors.esmeralda,
				text: 'text-esmeralda',
			}
		case 'downloading':
			return {
				icon: CloudDownloadIcon,
				label: s.pack.downloadingFile(Math.round(file.progress * 100)),
				color: colors.esmeralda,
				text: 'text-esmeralda',
			}
		case 'update':
			return {
				icon: Refresh01Icon,
				label: s.pack.updateAvailable,
				color: colors.avisoText,
				text: 'text-aviso-text',
			}
		case 'error':
			return {
				icon: Alert02Icon,
				label: s.pack.errorRetry,
				color: colors.error,
				text: 'text-error',
			}
		case 'noSpace':
			return {
				icon: HardDriveIcon,
				label: s.pack.noSpaceShort,
				color: colors.error,
				text: 'text-error',
			}
		default:
			return {
				icon: Clock01Icon,
				label: active ? s.pack.queued : s.pack.pending,
				color: colors.apagado,
				text: 'text-apagado',
			}
	}
}

// A card's overall state from its files: what needs attention first.
export function cardPackState(
	s: Strings,
	files: PackFileStatus[],
	active: boolean,
): PackStateInfo {
	const find = (state: PackFileStatus['state']) =>
		files.filter((file) => file.state === state)

	const downloading = find('downloading')[0]

	if (downloading) {
		const done = find('done').length

		return {
			...fileStateInfo(s, downloading, active),
			label: s.pack.downloadingOf(done + 1, files.length),
		}
	}

	for (const state of ['error', 'noSpace'] as const) {
		const file = find(state)[0]

		if (file) return fileStateInfo(s, file, active)
	}

	const updates = find('update').length

	if (updates > 0) {
		return {
			...fileStateInfo(s, find('update')[0], active),
			label: s.pack.updates(updates),
		}
	}

	const queued = find('queued')[0]

	if (queued) return fileStateInfo(s, queued, active)

	return { ...fileStateInfo(s, files[0], active), label: s.pack.readyShort }
}

// Problems first, then pending, then ready, so nothing needs hunting.
export function cardPackRank(files: PackFileStatus[]) {
	if (
		files.some((file) =>
			['downloading', 'error', 'noSpace'].includes(file.state),
		)
	)
		return 0

	return files.some((file) => file.state !== 'done') ? 1 : 2
}

export type SyncFeedback = {
	type: 'success' | 'warning' | 'error'
	title: string
	message: string
}

// What to tell the user after they tap "Descargar" or "Buscar
// actualizaciones"; null when there's nothing to say (paused) or when the
// offline banner says it.
export function syncFeedback(
	s: Strings,
	result: SyncResult,
): SyncFeedback | null {
	switch (result.kind) {
		case 'checkFailed':
			return {
				type: 'warning',
				title: s.pack.checkFailedTitle,
				message: s.pack.checkFailedMessage,
			}
		case 'upToDate':
			return {
				type: 'success',
				title: s.pack.upToDateTitle,
				message: s.pack.noUpdates,
			}
		case 'waiting':
			return {
				type: 'warning',
				title: s.pack.waitingTitle,
				message: s.pack.waitingMessage,
			}
		case 'noSpace':
			return {
				type: 'error',
				title: s.pack.noSpace,
				message: s.pack.noSpaceMessage,
			}
		case 'downloaded':
			if (result.failed > 0) {
				return {
					type: 'warning',
					title: s.pack.someMissingTitle,
					message: s.pack.someMissingMessage(result.failed),
				}
			}

			return {
				type: 'success',
				title: s.pack.readyTitle,
				message:
					result.count > 0
						? s.pack.downloadedCount(result.count)
						: s.pack.noUpdates,
			}
		default:
			return null
	}
}
