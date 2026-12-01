import { useCallback, useEffect, useState } from 'react'

import { getAnimalView, setAnimalView } from '@/services/preferences'
import type { AnimalView, AnimalViewScope } from '@/types/settings'

// AR or the 360° view for a card's viewer or a duel (`scope`), the last one
// chosen there or in Configuración. `view` is null while it's read, so a viewer
// never opens the wrong one first. Setting it shows at once and saves in the
// background; `reload` reads it again (the card screen, after a viewer
// changed it).
export function useAnimalView(scope: AnimalViewScope) {
	const [view, setState] = useState<AnimalView | null>(null)

	useEffect(() => {
		let cancelled = false

		void getAnimalView(scope).then((value) => {
			// A choice made while reading wins over the stored one.
			if (!cancelled) setState((current) => current ?? value)
		})

		return () => {
			cancelled = true
		}
	}, [scope])

	const reload = useCallback(() => {
		void getAnimalView(scope).then(setState)
	}, [scope])

	const setView = useCallback(
		(value: AnimalView) => {
			setState(value)
			void setAnimalView(scope, value)
		},
		[scope],
	)

	return { view, setView, reload }
}
