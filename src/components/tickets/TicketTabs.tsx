import { useStrings } from '@/hooks/useStrings'
import { SegmentedTabs } from '@/components/ui/SegmentedTabs'
import type { MyTicketsTab, Purchase } from '@/types/tickets'

type TicketTabsProps = {
	tab: MyTicketsTab
	activePurchases: Purchase[]
	historyPurchases: Purchase[]
	onChangeTab: (tab: MyTicketsTab) => void
}

export function TicketTabs({
	tab,
	activePurchases,
	historyPurchases,
	onChangeTab,
}: TicketTabsProps) {
	const s = useStrings()
	return (
		<SegmentedTabs
			value={tab}
			onChange={onChangeTab}
			tabs={[
				{
					key: 'active',
					label: s.tickets.activeTab,
					count: activePurchases.length,
				},
				{
					key: 'history',
					label: s.tickets.history,
					count: historyPurchases.length,
				},
			]}
		/>
	)
}
