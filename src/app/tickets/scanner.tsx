import {
	ArrowRight01Icon,
	CheckmarkCircle02Icon,
	QrCodeScanIcon,
} from '@hugeicons/core-free-icons'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { router } from 'expo-router'
import { useRef, useState } from 'react'
import { ActivityIndicator, Linking, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { DuelDialog } from '@/components/duel/DuelDialog'
import { ScanFrame } from '@/components/duel/ScanFrame'
import BackButton from '@/components/ui/BackButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CameraNotice } from '@/components/ui/CameraNotice'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'
import { checkOffline } from '@/hooks/useNetworkStatus'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useStrings } from '@/hooks/useStrings'
import { useTicketScannerAccess } from '@/hooks/useTicketScannerAccess'
import { isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { scanTicket } from '@/services/tickets'
import colors from '@/theme/colors'
import type { ScanOutcome } from '@/types/tickets'
import { formatDate, formatTime } from '@/utils/format'

type ScanState =
	| { kind: 'scanning' }
	| { kind: 'loading' }
	| { kind: 'result'; code: string; outcome: ScanOutcome }
	| { kind: 'failed'; message: string }

// The QR stays in view after it's read: the same code is ignored until it has
// been out of sight for a moment, or a ticket just used would show as reused.
const SAME_CODE_COOLDOWN_MS = 3000

// Staff only (permission tickets.validate): reads a ticket's QR, shows what it
// is and the sale it came from, and marks it as used on confirm.
export default function TicketScannerScreen() {
	const s = useStrings()
	const insets = useSafeAreaInsets()
	const [permission, requestPermission] = useCameraPermissions()
	const { data: access } = useTicketScannerAccess()

	const [state, setState] = useState<ScanState>({ kind: 'scanning' })
	const lastScan = useRef<{ code: string; at: number } | null>(null)

	useSessionRedirect()

	const allowed = access?.can_validate === true
	const scanning = allowed && state.kind === 'scanning'
	const outcome = state.kind === 'result' ? state.outcome : null
	const ticket = outcome?.ticket ?? null

	const resume = () => {
		if (lastScan.current) lastScan.current.at = Date.now()
		setState({ kind: 'scanning' })
	}

	const send = async (code: string, preview: boolean) => {
		setState({ kind: 'loading' })

		try {
			if (await checkOffline()) {
				notifyOffline(s.tickets.scanner.offline)
				resume()
				return
			}

			setState({
				kind: 'result',
				code,
				outcome: await scanTicket(code, preview),
			})
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline(s.tickets.scanner.offline)
				resume()
				return
			}

			setState({
				kind: 'failed',
				message:
					error instanceof Error ? error.message : s.tickets.scanner.failed,
			})
		}
	}

	const handleScan = (code: string) => {
		const last = lastScan.current
		const now = Date.now()
		const repeated =
			last?.code === code && now - last.at < SAME_CODE_COOLDOWN_MS

		lastScan.current = { code, at: now }

		if (!repeated) void send(code, true)
	}

	const keepScanning = {
		title: s.tickets.scanner.next,
		icon: ArrowRight01Icon,
		onPress: resume,
	}

	return (
		<View className='flex-1 bg-tinta'>
			<ScreenStatusBar style='light' />

			{permission?.granted && allowed && (
				<View className='absolute inset-0'>
					<CameraView
						// Inline: CameraView isn't wired to NativeWind.
						style={{ flex: 1 }}
						facing='back'
						barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
						// Stops scanning while a dialog or request is open.
						onBarcodeScanned={
							scanning ? ({ data }) => handleScan(data) : undefined
						}
					/>
				</View>
			)}

			<View
				className='absolute inset-0 justify-between px-5'
				style={{
					paddingTop: insets.top + 8,
					paddingBottom: insets.bottom + 32,
				}}
			>
				<View>
					<BackButton
						onPress={() => router.back()}
						variant='outline'
						position='relative'
					/>

					<CameraNotice
						icon={QrCodeScanIcon}
						message={
							access && !allowed
								? s.tickets.scanner.notAllowed
								: s.tickets.scanner.aim
						}
						className='mt-4'
					/>
				</View>

				<View className='items-center'>
					{permission && !permission.granted ? (
						<CameraNotice
							message={s.tickets.scanner.cameraNeeded}
							className='w-full'
						>
							<Button
								title={
									permission.canAskAgain
										? s.duel.allowCamera
										: s.duel.openSettings
								}
								onPress={() => {
									if (permission.canAskAgain) {
										void requestPermission()
									} else {
										void Linking.openSettings()
									}
								}}
							/>
						</CameraNotice>
					) : (
						<View className='items-center justify-center'>
							<ScanFrame />

							{state.kind === 'loading' && (
								<View className='absolute'>
									<ActivityIndicator size='large' color={colors.lima} />
								</View>
							)}
						</View>
					)}
				</View>

				{/* Keeps the frame centered (justify-between). */}
				<View />
			</View>

			<DuelDialog
				visible={outcome !== null}
				align='center'
				title={ticket?.type.name ?? s.tickets.scanner.unknownTicket}
				message={
					outcome?.kind === 'refused'
						? s.tickets.scanner.refused[outcome.reason]
						: undefined
				}
				primary={
					state.kind === 'result' && outcome?.kind === 'valid'
						? {
								title: s.tickets.scanner.confirm,
								icon: CheckmarkCircle02Icon,
								onPress: () => void send(state.code, false),
							}
						: keepScanning
				}
				secondary={
					outcome?.kind === 'valid'
						? { title: s.tickets.scanner.cancel, onPress: resume }
						: undefined
				}
				onRequestClose={resume}
			>
				{outcome && (
					<View className='items-center gap-3'>
						<Badge
							dot
							tone={
								outcome.kind === 'redeemed'
									? 'success'
									: outcome.kind === 'valid'
										? 'pending'
										: 'error'
							}
							label={s.tickets.scanner.result[outcome.kind]}
						/>

						{ticket && (
							<View className='items-center gap-1'>
								<Text className='text-center font-sans-bold text-[15px] text-tinta'>
									{ticket.customer
										? s.tickets.scanner.customer(ticket.customer)
										: s.tickets.scanner.noCustomer}
								</Text>

								<Text className='text-body text-center text-tinta-2'>
									{ticket.sale.total > 1
										? s.tickets.scanner.boughtWith(
												ticket.sale.total - 1,
												ticket.sale.types
													.map(
														(type) =>
															`${type.count} ${type.name ?? s.tickets.defaultType}`,
													)
													.join(', '),
											)
										: s.tickets.scanner.onlyTicket}
								</Text>

								{ticket.sale.total > 1 && (
									<Text className='text-body text-center text-tinta-2'>
										{s.tickets.scanner.usedCount(
											ticket.sale.used,
											ticket.sale.total,
										)}
									</Text>
								)}

								{ticket.folio && (
									<Text className='text-meta text-center'>
										{s.tickets.scanner.sale(ticket.folio)}
									</Text>
								)}
							</View>
						)}

						{outcome.kind === 'refused' && ticket?.used_at && (
							<Text className='text-center font-sans-bold text-[13px] text-tinta'>
								{s.tickets.scanner.usedAt(
									formatDate(s, ticket.used_at),
									formatTime(s, ticket.used_at),
									ticket.validated_by,
								)}
							</Text>
						)}
					</View>
				)}
			</DuelDialog>

			<DuelDialog
				visible={state.kind === 'failed'}
				align='center'
				title={s.tickets.scanner.failed}
				message={state.kind === 'failed' ? state.message : undefined}
				primary={keepScanning}
				onRequestClose={resume}
			/>
		</View>
	)
}
