import {
	ArrowRight01Icon,
	Cards01Icon,
	Location01Icon,
	QrCodeScanIcon,
	Refresh01Icon,
	SwordsIcon,
	Ticket01Icon,
} from '@hugeicons/core-free-icons'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Location from 'expo-location'
import { router, useFocusEffect } from 'expo-router'
import { useStrings } from '@/hooks/useStrings'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, Linking, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { CardStats } from '@/components/deck/CardStats'
import { CameraNotice } from '@/components/ui/CameraNotice'
import { DuelDialog } from '@/components/duel/DuelDialog'
import { ScanFrame } from '@/components/duel/ScanFrame'
import { Badge } from '@/components/ui/Badge'
import BackButton from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import { useDuel } from '@/contexts/DuelContext'
import { useCardAsset, useCardFace } from '@/hooks/useCardAsset'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { useNetworkStatus } from '@/hooks/useNetworkStatus'
import { useSessionRedirect } from '@/hooks/useSessionRedirect'
import { useZooDeckMap } from '@/hooks/useZooDeckMap'
import { isNetworkError } from '@/services/api'
import {
	startDuelHere,
	type Coordinates,
	type DuelStartResult,
} from '@/services/duels'
import { getDuelCoordinates } from '@/services/location'
import { notifyOffline } from '@/services/offline-notice'
import colors from '@/theme/colors'
import { formatUnlockTime } from '@/utils/cards'
import { focalPointPosition } from '@/utils/focalPosition'

type ScanState =
	| { kind: 'scanning' }
	| { kind: 'loading' }
	| (DuelStartResult & { code: string })

// After a refusal or "Rechazar" the QR is usually still in view: ignore the
// same code for a moment so the dialog doesn't open again right away.
const SAME_CODE_COOLDOWN_MS = 3000

export default function ScanScreen() {
	const s = useStrings()
	const insets = useSafeAreaInsets()
	const [permission, requestPermission] = useCameraPermissions()
	const { isOffline } = useNetworkStatus()
	const { begin } = useDuel()
	const { addOwnedCard } = useDataRefresh()

	const [state, setState] = useState<ScanState>({ kind: 'scanning' })
	const startedCard = state.kind === 'started' ? state.duel.card : null
	const challengerImage = useCardAsset(
		undefined,
		'thumbnail',
		startedCard?.pack?.thumbnail,
		startedCard?.thumbnail_image ?? null,
	).uri
	const ownedFace = useCardFace(state.kind === 'owned' ? state.card : null)
	const lastScan = useRef<{ code: string; at: number } | null>(null)

	useSessionRedirect()

	// The server says whether duels check the visit; only then is the location
	// needed.
	const { data: zoodeck, refresh: refreshEnforced } = useZooDeckMap(null)
	const enforced = zoodeck?.visit?.enforced === true

	// The visit (location, zone, ticket) is checked on arrival with the same
	// rules as POST /duels, so nobody scans a plate only to be turned away.
	// Asking here also keeps the permission prompt out of the middle of a scan.
	const [position, setPosition] = useState<Coordinates | null>(null)
	const [located, setLocated] = useState(false)
	const visitCheck = useZooDeckMap(
		position ? [position.longitude, position.latitude] : null,
		position?.accuracy,
		// The raw fix, as POST /duels gets it: a rounded one could turn away
		// someone at the edge the server would accept.
		{ enabled: enforced && located, exact: true },
	)
	const visit = visitCheck.data?.visit
	// Without an answer (offline, error, still loading) scanning stays on:
	// the server checks again on every scan.
	const blockedBy =
		enforced && visit?.enforced && visit.reason ? visit.reason : null

	const locate = useCallback(async (fresh = false) => {
		setPosition(await getDuelCoordinates(true, fresh))
		setLocated(true)
	}, [])

	// Back from buying a ticket or from the settings: check again. The fix may
	// be the same (same key), so the answer is refreshed too.
	const { refresh: refreshVisit } = visitCheck
	const focusedBefore = useRef(false)
	const locatedBefore = useRef(false)

	useFocusEffect(
		useCallback(() => {
			if (focusedBefore.current) void refreshEnforced()
			focusedBefore.current = true
		}, [refreshEnforced]),
	)

	useFocusEffect(
		useCallback(() => {
			if (!enforced) return

			void locate()
			if (locatedBefore.current) void refreshVisit()
			locatedBefore.current = true
		}, [enforced, locate, refreshVisit]),
	)

	const resume = () => {
		if (lastScan.current) lastScan.current.at = Date.now()
		setState({ kind: 'scanning' })
	}

	const handleScan = async (code: string) => {
		const last = lastScan.current

		if (last?.code === code && Date.now() - last.at < SAME_CODE_COOLDOWN_MS) {
			return
		}

		lastScan.current = { code, at: Date.now() }

		if (isOffline) {
			notifyOffline()
			return
		}

		setState({ kind: 'loading' })

		try {
			const result = await startDuelHere(code)

			setState({ ...result, code })
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline()
				resume()
				return
			}

			setState({
				kind: 'unavailable',
				code,
				message: error instanceof Error ? error.message : s.duel.startFailed,
			})
		}
	}

	const accept = () => {
		if (state.kind !== 'started') return

		begin(state.code, state.duel)
		router.replace('/duel/play')
	}

	const openCard = () => {
		if (state.kind !== 'owned') return

		void addOwnedCard(state.card)
		router.replace(`/deck/${state.card.id}`)
	}

	const allowLocation = async () => {
		const permission = await Location.requestForegroundPermissionsAsync()

		if (!permission.granted && !permission.canAskAgain) {
			void Linking.openSettings()
		}

		resume()
		if (permission.granted) void locate()
	}

	const retryLocation = async () => {
		await locate(true)
		void refreshVisit()
	}

	const scanning = state.kind === 'scanning' && !blockedBy

	const visitAction =
		blockedBy === 'location_required'
			? {
					title: s.duel.allowLocation,
					icon: Location01Icon,
					onPress: () => void allowLocation(),
				}
			: blockedBy === 'no_ticket'
				? {
						title: s.duel.buyTicket,
						icon: Ticket01Icon,
						onPress: () => router.push('/tickets'),
					}
				: {
						title: s.duel.retryLocation,
						icon: Refresh01Icon,
						onPress: () => void retryLocation(),
					}

	return (
		<View className='flex-1 bg-tinta'>
			<ScreenStatusBar style='light' />

			{permission?.granted && (
				<View className='absolute inset-0'>
					<CameraView
						// Inline: CameraView isn't wired to NativeWind.
						style={{ flex: 1 }}
						facing='back'
						barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
						// Stops scanning while a dialog or request is open.
						onBarcodeScanned={
							scanning ? ({ data }) => void handleScan(data) : undefined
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

					{/* Scanning hints, only while the camera reads QRs. */}
					{!blockedBy && (
						<CameraNotice
							icon={QrCodeScanIcon}
							message={s.duel.aimAtPlate}
							className='mt-4'
						/>
					)}
				</View>

				<View className='items-center'>
					{blockedBy ? (
						// The scanner is off until the visit allows a duel.
						<CameraNotice
							icon={blockedBy === 'no_ticket' ? Ticket01Icon : Location01Icon}
							message={`${s.duel.visitTitles[blockedBy]}. ${s.duel.visit[blockedBy].message}`}
							className='w-full'
						>
							<Button
								title={visitAction.title}
								icon={visitAction.icon}
								iconPosition='leading'
								onPress={visitAction.onPress}
							/>
						</CameraNotice>
					) : permission && !permission.granted ? (
						<CameraNotice message={s.duel.cameraNeeded} className='w-full'>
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

				{blockedBy ? (
					// Keeps the panel centered (justify-between).
					<View />
				) : (
					<Text className='text-center font-sans-semibold text-[14px] text-blanco'>
						{s.duel.notDetected}
					</Text>
				)}
			</View>

			{/* A-19 RETO */}
			<DuelDialog
				visible={state.kind === 'started'}
				image={challengerImage}
				imagePosition={focalPointPosition(startedCard?.thumbnail_focal)}
				overline={
					state.kind === 'started'
						? [s.duel.newDuel, state.duel.card.category_name]
								.filter(Boolean)
								.join(' · ')
						: undefined
				}
				title={
					state.kind === 'started'
						? s.duel.challenged(state.duel.card.name)
						: undefined
				}
				message={s.duel.answerToWin}
				primary={{ title: s.duel.accept, icon: SwordsIcon, onPress: accept }}
				// Rejecting costs nothing: the duel resumes on the next scan.
				secondary={{ title: s.duel.reject, onPress: resume }}
				onRequestClose={resume}
			>
				{state.kind === 'started' && (
					<CardStats stats={state.duel.card.stats} variant='pill' />
				)}
			</DuelDialog>

			{/* 409: the card is already in the deck */}
			<DuelDialog
				visible={state.kind === 'owned'}
				image={ownedFace.uri}
				imageLook='card'
				imagePosition={ownedFace.position}
				align='center'
				title={state.kind === 'owned' ? state.card.name : undefined}
				message={state.kind === 'owned' ? state.message : undefined}
				primary={{
					title: s.duel.seeCard,
					icon: Cards01Icon,
					onPress: openCard,
				}}
				secondary={{ title: s.duel.keepScanning, onPress: resume }}
				onRequestClose={resume}
			/>

			{/* 423: attempts exhausted, locked until a given time */}
			<DuelDialog
				visible={state.kind === 'locked'}
				align='center'
				title={s.duel.comeBackLater}
				message={state.kind === 'locked' ? state.message : undefined}
				primary={{
					title: s.duel.keepScanning,
					icon: ArrowRight01Icon,
					onPress: resume,
				}}
				onRequestClose={resume}
			>
				{state.kind === 'locked' && state.attempts.locked_until && (
					<Badge
						tone='pending'
						dot
						label={s.duel.availableAt(
							formatUnlockTime(s, state.attempts.locked_until),
						)}
					/>
				)}
			</DuelDialog>

			{/* 404 / 410 / 422: unknown or expired QR, card without questions */}
			<DuelDialog
				visible={state.kind === 'unavailable'}
				align='center'
				title={s.duel.couldNotStart}
				message={state.kind === 'unavailable' ? state.message : undefined}
				primary={{
					title: s.duel.keepScanning,
					icon: ArrowRight01Icon,
					onPress: resume,
				}}
				onRequestClose={resume}
			/>

			{/* 403 / 422 with a reason: the visit checks (location, zone, ticket) */}
			<DuelDialog
				visible={state.kind === 'visit'}
				align='center'
				title={
					state.kind === 'visit' ? s.duel.visitTitles[state.reason] : undefined
				}
				message={state.kind === 'visit' ? state.message : undefined}
				primary={
					state.kind === 'visit' && state.reason === 'no_ticket'
						? {
								title: s.duel.buyTicket,
								icon: Ticket01Icon,
								onPress: () => router.replace('/tickets'),
							}
						: state.kind === 'visit' && state.reason === 'location_required'
							? {
									title: s.duel.allowLocation,
									icon: Location01Icon,
									onPress: () => void allowLocation(),
								}
							: {
									title: s.duel.keepScanning,
									icon: ArrowRight01Icon,
									onPress: resume,
								}
				}
				// Outside the zoo there's nothing to do here but keep scanning.
				secondary={
					state.kind === 'visit' && state.reason !== 'outside_zoo'
						? { title: s.duel.keepScanning, onPress: resume }
						: undefined
				}
				onRequestClose={resume}
			/>
		</View>
	)
}
