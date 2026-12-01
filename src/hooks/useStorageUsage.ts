import { useCallback, useState } from 'react'

import {
	clearTempFiles,
	measureStorage,
	type StorageUsage,
} from '@/services/storage'

// What the app keeps on the phone. Measured on mount; `reload` measures
// again (a screen that stayed mounted while the pack changed it).
export function useStorageUsage() {
	const [usage, setUsage] = useState<StorageUsage>(measureStorage)

	const reload = useCallback(() => setUsage(measureStorage()), [])

	const clearTemp = useCallback(async () => {
		await clearTempFiles()
		setUsage(measureStorage())
	}, [])

	return { ...usage, reload, clearTemp }
}
