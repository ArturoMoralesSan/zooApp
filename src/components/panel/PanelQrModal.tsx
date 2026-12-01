import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconBox } from '@/components/ui/IconBox'
import { Modal } from '@/components/ui/Modal'
import { type User } from '@/services/auth'
import colors from '@/theme/colors'
import { QrCodeIcon } from '@hugeicons/core-free-icons'
import { ActivityIndicator, Text, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { QrFrame } from '@/components/ui/QrFrame'

type PanelQrModalProps = {
	visible: boolean
	user: User | null
	onClose: () => void
}

export function PanelQrModal({ visible, user, onClose }: PanelQrModalProps) {
	const s = useStrings()
	return (
		<Modal visible={visible} onClose={onClose}>
			{/* ENCABEZADO */}

			<View className='items-center'>
				<IconBox icon={QrCodeIcon} size='lg' />

				<Text className='text-h2 mt-3 text-center text-tinta'>
					{s.explore.myQr}
				</Text>

				<Text className='text-body mt-1 text-center text-tinta-2'>
					{s.explore.qrModalMessage}
				</Text>
			</View>

			{/* CÓDIGO QR */}

			<QrFrame className='mt-5'>
				{user?.qr_token ? (
					<QRCode
						value={user.qr_token}
						size={180}
						backgroundColor={colors.blanco}
						color={colors.bosque}
					/>
				) : (
					<View className='h-[180px] w-[180px] items-center justify-center bg-blanco'>
						<ActivityIndicator size='large' color={colors.esmeralda} />
					</View>
				)}
			</QrFrame>

			{/* INFORMACIÓN */}

			<Card className='mt-4'>
				<Text className='text-h3 text-tinta'>{s.explore.personalCode}</Text>

				<Text className='text-meta mt-1'>{s.explore.personalCodeMessage}</Text>
			</Card>

			<Button title={s.common.close} onPress={onClose} className='mt-6' />
		</Modal>
	)
}
