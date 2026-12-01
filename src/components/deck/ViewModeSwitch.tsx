import { CubeIcon, SmartPhone01Icon } from '@hugeicons/core-free-icons'

import { useStrings } from '@/hooks/useStrings'
import type { ViewerMode } from '@/components/deck/CardViewerScene'
import { ModeSwitch, type ModeSwitchOption } from '@/components/ui/ModeSwitch'

type ViewModeSwitchProps = {
	value: ViewerMode
	onChange: (mode: ViewerMode) => void
	className?: string
}

// The card view's 3D model or card.
export function ViewModeSwitch({
	value,
	onChange,
	className,
}: ViewModeSwitchProps) {
	const s = useStrings()
	const options: ModeSwitchOption<ViewerMode>[] = [
		{ value: 'model', icon: CubeIcon, label: s.deck.viewModel },
		{ value: 'card', icon: SmartPhone01Icon, label: s.deck.viewCard },
	]

	return (
		<ModeSwitch
			options={options}
			value={value}
			onChange={onChange}
			className={className}
		/>
	)
}
