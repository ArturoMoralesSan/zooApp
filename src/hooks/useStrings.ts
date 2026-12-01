import { useSyncExternalStore } from 'react'

import { getStrings, subscribeLanguage, type Strings } from '@/i18n'

// The texts in the app's current language. A new object per language, so
// everything that reads it (and anything memoised on it) updates on a change.
// Pass it to the utils that build text instead of letting them read it.
export function useStrings(): Strings {
	return useSyncExternalStore(subscribeLanguage, getStrings)
}
