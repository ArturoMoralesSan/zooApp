import { File, Paths } from './file-system'

// MapLibre's sources don't load in Jest (untranspiled ESM). Only the offline
// manager the storage screen uses: clearing the ambient cache empties the
// tile database, as on the phone.
export const OfflineManager = {
	async clearAmbientCache() {
		const tiles = new File(Paths.document, 'mbgl-offline.db')

		if (tiles.exists) tiles.delete()
	},
}
