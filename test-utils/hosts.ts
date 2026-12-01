import { screen } from '@testing-library/react-native'

type HostNode = {
	type: string
	props: Record<string, unknown>
	children: (HostNode | string)[] | null
}

// expo-image's host element in the Jest tree; RN images are `Image`.
export const EXPO_IMAGE = 'ViewManagerAdapter_ExpoImage'

// Host elements of one type in the rendered tree. RNTL 14 has no
// UNSAFE_*ByType, and images without a label have no role to query.
export function hostsOfType(type: string): HostNode[] {
	const found: HostNode[] = []
	const visit = (node: unknown) => {
		if (!node || typeof node !== 'object') return
		if (Array.isArray(node)) return node.forEach(visit)

		const host = node as HostNode

		if (host.type === type) found.push(host)
		host.children?.forEach(visit)
	}

	visit(screen.toJSON())

	return found
}
