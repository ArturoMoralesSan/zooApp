import type { ImageContentPosition } from 'expo-image'

import type { FocalPoint } from '@/types/species'

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const percent = (value: number) => `${Math.round(clamp01(value) * 100)}%`

// expo-image `contentPosition` for a focal point, the same rule as CSS
// `object-position` in the admin panel: the point is kept visible, not
// centred. Without one, the image stays centred.
export function focalPosition(
	x?: number | null,
	y?: number | null,
): ImageContentPosition {
	if (x == null || y == null) return 'center'

	return { left: percent(x), top: percent(y) }
}

export function focalPointPosition(
	point?: FocalPoint | null,
): ImageContentPosition {
	return focalPosition(point?.x, point?.y)
}
