import { useNavigation } from 'expo-router'
import { useEffect } from 'react'

// iOS's swipe from the left edge would leave a screen with a Viro view
// without going through useViroExit (Android's back goes through
// BackHandler), so those screens turn it off. The parent gets it too: a
// screen reached with `replace` is the only one in its nested stack
// (duel/play), and there the swipe would close the whole stack.
export function useNoSwipeBack() {
	const navigation = useNavigation()

	useEffect(() => {
		const parent = navigation.getParent()

		navigation.setOptions({ gestureEnabled: false })
		parent?.setOptions({ gestureEnabled: false })

		return () => {
			navigation.setOptions({ gestureEnabled: true })
			parent?.setOptions({ gestureEnabled: true })
		}
	}, [navigation])
}
