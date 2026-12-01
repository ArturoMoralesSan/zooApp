import { useStrings } from '@/hooks/useStrings'
import { ListCard } from '@/components/ui/ListCard'
import { Logout01Icon } from '@hugeicons/core-free-icons'

type LogoutCardProps = {
	loggingOut: boolean
	onLogout: () => void
}

export function LogoutCard({ loggingOut, onLogout }: LogoutCardProps) {
	const s = useStrings()
	return (
		<ListCard
			icon={Logout01Icon}
			title={loggingOut ? s.explore.loggingOut : s.explore.logout}
			description={s.explore.logoutDescription}
			// No handler while logging out, so it can't be pressed twice.
			onPress={loggingOut ? undefined : onLogout}
			className='mt-3'
		/>
	)
}
