import { Rotate360Icon } from '@hugeicons/core-free-icons'

import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { CameraNotice } from '@/components/ui/CameraNotice'

type SurfaceOfferProps = {
	onAccept: () => void
	className?: string
}

// Shown when AR finds no surface for a while: the 360° view needs none.
export function SurfaceOffer({ onAccept, className }: SurfaceOfferProps) {
	const s = useStrings()
	return (
		<CameraNotice message={s.ar.noSurface} className={className}>
			<Button
				title={s.ar.view360}
				variant='secondary'
				icon={Rotate360Icon}
				iconPosition='leading'
				onPress={onAccept}
			/>
		</CameraNotice>
	)
}
