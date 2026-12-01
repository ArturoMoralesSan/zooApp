import { CloudDownloadIcon } from '@hugeicons/core-free-icons'
import { Text, View } from 'react-native'

import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { IconBox } from '@/components/ui/IconBox'
import { Modal } from '@/components/ui/Modal'

type OfflinePackIntroModalProps = {
	visible: boolean
	// "4.3 MB".
	size: string
	// On mobile data the button says so: the download would use it.
	cellular: boolean
	onDownload: () => void
	onLater: () => void
}

// First ZooDeck visit with nothing downloaded: offers the offline pack once.
export function OfflinePackIntroModal({
	visible,
	size,
	cellular,
	onDownload,
	onLater,
}: OfflinePackIntroModalProps) {
	const s = useStrings()
	return (
		<Modal visible={visible} onClose={onLater}>
			<View className='items-center'>
				<IconBox icon={CloudDownloadIcon} size='lg' />

				<Text className='text-h2 mt-3 text-center text-tinta'>
					{s.pack.introTitle}
				</Text>

				<Text className='text-body mt-2 text-center text-tinta-2'>
					{s.pack.introMessage}
				</Text>

				<Text className='text-meta mt-3 text-center'>
					{cellular ? s.pack.introCellular(size) : s.pack.introSize(size)}
				</Text>
			</View>

			<Button
				title={
					cellular
						? s.pack.introDownloadData(size)
						: s.pack.introDownloadNow(size)
				}
				onPress={onDownload}
				className='mt-6'
			/>
			<Button
				title={cellular ? s.pack.waitForWifi : s.pack.later}
				variant='secondary'
				onPress={onLater}
				className='mt-3'
			/>
		</Modal>
	)
}
