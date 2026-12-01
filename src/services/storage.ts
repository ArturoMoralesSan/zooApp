import { OfflineManager } from '@maplibre/maplibre-react-native'
import { Directory, File, Paths } from 'expo-file-system'
import { Image } from 'expo-image'

import { cardsRoot, packsDir } from '@/services/packStore'
import type { StorageCategory } from '@/types/settings'

// What the app keeps on the phone, measured from the folders themselves.
// Temporary files are caches the libraries refill on their own.

// Viro copies each model it loads to cache/Viro<n>tmp and never deletes it.
const VIRO_TEMP = /^Viro\d+tmp$/
// React Native's Image (Fresco) and expo-image (Glide) disk caches.
const reactImageCache = () => new Directory(Paths.cache, 'image_cache')
const expoImageCache = () =>
	new Directory(Paths.cache, 'image_manager_disk_cache')
// MapLibre's tile cache (it also holds offline regions; the app has none).
const mapTiles = () => new File(Paths.document, 'mbgl-offline.db')

export type StorageUsage = {
	categories: StorageCategory[]
	freeBytes: number
}

function bytesOf(item: Directory | File): number {
	try {
		if (!item.exists) return 0
		if (item instanceof File) return item.size ?? 0

		return item.list().reduce((sum, child) => sum + bytesOf(child), 0)
	} catch {
		return 0
	}
}

function viroTempFiles(): File[] {
	try {
		return Paths.cache
			.list()
			.filter(
				(item): item is File =>
					item instanceof File && VIRO_TEMP.test(item.name),
			)
	} catch {
		return []
	}
}

export function measureStorage(): StorageUsage {
	const cards = bytesOf(packsDir) + bytesOf(cardsRoot)
	const cache = [
		...viroTempFiles(),
		reactImageCache(),
		expoImageCache(),
		mapTiles(),
	].reduce((sum, item) => sum + bytesOf(item), 0)

	return {
		categories: [
			{ key: 'cards', bytes: cards },
			{ key: 'cache', bytes: cache },
		],
		freeBytes: Paths.availableDiskSpace,
	}
}

function deleteQuietly(item: Directory | File) {
	try {
		if (item.exists) item.delete()
	} catch {
		// Locked or gone: it's cache, the system clears it eventually.
	}
}

// Call it only with no AR or 3D view open: Viro reads its copies while
// a model loads.
export async function clearTempFiles() {
	viroTempFiles().forEach(deleteQuietly)
	deleteQuietly(reactImageCache())

	await Promise.allSettled([
		Image.clearDiskCache(),
		OfflineManager.clearAmbientCache(),
	])
}
