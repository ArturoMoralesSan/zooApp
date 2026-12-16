import {
	ArrowRight01Icon,
	Cards01Icon,
	Flag02Icon,
	Refresh01Icon,
	SwordsIcon,
	Target02Icon,
	Touch01Icon,
} from '@hugeicons/core-free-icons'
import { ViroARSceneNavigator } from '@reactvision/react-viro'
import { router, useFocusEffect } from 'expo-router'
import { useStrings } from '@/hooks/useStrings'
import { ScreenStatusBar } from '@/components/ui/ScreenStatusBar'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { CardStats } from '@/components/deck/CardStats'
import { CameraNotice } from '@/components/ui/CameraNotice'
import {
	ModelPlacementScene,
	type ModelPlacementSceneProps,
} from '@/components/ar/ModelPlacementScene'
import { AnimalViewSwitch } from '@/components/ar/AnimalViewSwitch'
import { SurfaceOffer } from '@/components/ar/SurfaceOffer'
import { Viewer360 } from '@/components/ar/Viewer360'
import { DuelAnswer, type DuelAnswerState } from '@/components/duel/DuelAnswer'
import { DuelDialog } from '@/components/duel/DuelDialog'
import { DuelPoints } from '@/components/duel/DuelPoints'
import { Badge } from '@/components/ui/Badge'
import BackButton from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import Toast, { type ToastType } from '@/components/ui/Toast'
import { useDuel } from '@/contexts/DuelContext'
import { useAnimalView } from '@/hooks/useAnimalView'
import { useArAvailability } from '@/hooks/useArAvailability'
import { useArPlacement } from '@/hooks/useArPlacement'
import { useCardAsset, useCardFace } from '@/hooks/useCardAsset'
import { useDataRefresh } from '@/hooks/useDataRefresh'
import { useNetworkStatus } from '@/hooks/useNetworkStatus'
import { useSessionGraphics } from '@/hooks/useSessionGraphics'
import { useSurfaceOffer } from '@/hooks/useSurfaceOffer'
import { useNoSwipeBack } from '@/hooks/useNoSwipeBack'
import { useViroExit } from '@/hooks/useViroHandoff'
import { ApiError, isNetworkError } from '@/services/api'
import { notifyOffline } from '@/services/offline-notice'
import { clearDuelCache } from '@/services/packSync'
import colors from '@/theme/colors'
import type { AnimalView, ArPlacement } from '@/types/settings'
import { formatUnlockTime, rarityLabel } from '@/utils/cards'
import { focalPointPosition } from '@/utils/focalPosition'
import { GRAPHICS_PRESETS } from '@/utils/settings'
import { DEBUG_DUEL_CODE, ZOODECK_QUIZ_DEBUG } from '@/utils/zoodeckDebug'

type Phase = 'placing' | 'ready' | 'quiz'
type ModelStatus = 'waiting' | 'loading' | 'loaded' | 'error'

type ToastState = {
	title: string
	message: string
	// Errors by default; a 409 isn't one.
	type?: ToastType
} | null

export default function DuelPlayScreen() {
	const s = useStrings()
	useNoSwipeBack()
	const insets = useSafeAreaInsets()
	const { isOffline } = useNetworkStatus()
	const { addOwnedCard, refreshCards, refreshProfile } = useDataRefresh()
	const { code, duel, answers, result, submitting, choose, retry, submit } =
		useDuel()

	// Debug duel: no QR, no AR. The 360° view stands in for the camera.
	const debug = ZOODECK_QUIZ_DEBUG && code === DEBUG_DUEL_CODE
	// The camera was already allowed to scan the QR.
	const availability = useArAvailability({ camera: false })
	// The view for this duel: the saved one, then what the switch picks.
	const savedView = useAnimalView('duel')
	const [target, setTarget] = useState<AnimalView | null>(null)

	if (target === null && savedView.view) setTarget(savedView.view)
	// The view being opened by the switch or the surface offer.
	const [switchingTo, setSwitchingTo] = useState<AnimalView | null>(null)
	// Without AR the animal shows in the 360° view, with nothing to place.
	const view = debug
		? '360'
		: target === null || availability === 'checking'
			? null
			: target === 'ar' && availability === 'ar'
				? 'ar'
				: '360'
	// From the offline pack when it's on the phone, else its URL (a rare
	// download at the zoo, announced in the placing notice).
	const model = useCardAsset(
		undefined,
		'model',
		duel?.card.pack?.model,
		duel?.card.model_url ?? null,
	)
	// Fixed once known: a new URI (e.g. the URL replaced by a local copy)
	// would reload the model and reset the placement.
	const [modelUrl, setModelUrl] = useState<string | null>(null)
	// How high it flies, fixed with it: a refresh can't move a placed animal.
	const [altitude, setAltitude] = useState(0)

	if (modelUrl === null && model.uri && !model.loading) {
		setModelUrl(model.uri)
		setAltitude(duel?.card.model_altitude ?? 0)
	}
	const thumbnail = useCardAsset(
		undefined,
		'thumbnail',
		duel?.card.pack?.thumbnail,
		duel?.card.thumbnail_image ?? null,
	).uri
	const thumbnailPosition = focalPointPosition(duel?.card.thumbnail_focal)
	const wonFace = useCardFace(result?.data.card)
	// Without a model there's nothing to place: straight to A-20.
	const [placingPhase, setPhase] = useState<Phase>(
		duel?.card.model_url ? 'placing' : 'ready',
	)
	// The 360° view has nothing to place either.
	const phase =
		view === '360' && placingPhase === 'placing' ? 'ready' : placingPhase
	const [planeFound, setPlaneFound] = useState(false)
	// 'plane': waiting for the tap, then loading. 'auto': loading from the
	// start, and A-20 waits for the animal to land.
	const [modelStatus, setModelStatus] = useState<ModelStatus>('waiting')
	// Read once per AR session, so the mode never changes mid-duel.
	const saved = useArPlacement().placement
	const [placement, setPlacement] = useState<ArPlacement | null>(null)

	if (placement === null && saved) setPlacement(saved)

	// The graphics level, also fixed for the duel.
	const graphics = useSessionGraphics()

	const auto = placement === 'auto'
	// AR not decided yet, or waiting for the saved mode.
	const startingAr =
		view === null || graphics === null || (view === 'ar' && placement === null)
	// The model loads as auto AR opens: 'waiting' is already loading.
	const modelLoading =
		modelStatus === 'loading' ||
		(auto && view === 'ar' && Boolean(modelUrl) && modelStatus === 'waiting')
	const [index, setIndex] = useState(0)
	const [retrying, setRetrying] = useState(false)
	const [toast, setToast] = useState<ToastState>(null)
	const hideToast = useCallback(() => setToast(null), [])

	// Every way out releases the AR (or 360°) view first: the card view
	// started while it was still alive came up blank (see useViroHandoff).
	const arExit = useViroExit('ar', modelLoading, auto)

	// Stable props: the scene keeps its placement across overlay re-renders.
	const sceneProps = useMemo<ModelPlacementSceneProps>(
		() => ({
			modelUrl,
			altitude,
			placement: placement ?? 'plane',
			graphics: graphics ?? GRAPHICS_PRESETS.high,
			closing: arExit.closing,
			onPlaneFound: () => setPlaneFound(true),
			// Auto places a model that's already loaded.
			onPlaced: () =>
				placement === 'auto'
					? setPhase((current) => (current === 'placing' ? 'ready' : current))
					: setModelStatus('loading'),
			onModelLoaded: () => {
				setModelStatus('loaded')
				if (placement !== 'auto') {
					setPhase((current) => (current === 'placing' ? 'ready' : current))
				}
			},
			// The quiz doesn't need the model: let the duel go on without it.
			onModelError: () => {
				setModelStatus('error')
				setPhase((current) => (current === 'placing' ? 'ready' : current))
			},
		}),
		[modelUrl, altitude, placement, graphics, arExit.closing],
	)

	const view360Exit = useViroExit(
		'scene3d',
		view === '360' && Boolean(modelUrl) && modelStatus === 'waiting',
	)
	// Leaving while a view closes for the other one: the switch leaves
	// instead. The ref is read by the pending switch, the state by the overlay.
	const afterSwitchRef = useRef<(() => void) | null>(null)
	const [leaving, setLeaving] = useState(false)
	const exiting = view === '360' ? view360Exit.exiting : arExit.exiting
	const switching = switchingTo !== null && !leaving
	// Only with ARCore and an animal to show; the debug duel has no AR.
	const showSwitch =
		!debug && availability === 'ar' && Boolean(modelUrl) && view !== null

	const exit = useCallback(
		(then: () => void) => {
			afterSwitchRef.current = then
			setLeaving(true)
			if (view === '360') view360Exit.exit(then)
			else arExit.exit(then)
		},
		[view, arExit, view360Exit],
	)
	const leave = useCallback(() => exit(() => router.back()), [exit])

	// Closes the open view, then opens the other one. `save`: chosen with the
	// switch, so it's remembered; the surface offer only changes this duel.
	const switchView = (next: AnimalView, save: boolean) => {
		if (view === null || view === next || switchingTo) return

		const current = view === 'ar' ? arExit : view360Exit

		if (save) savedView.setView(next)
		setSwitchingTo(next)
		current.exit(() => {
			if (afterSwitchRef.current) {
				afterSwitchRef.current()
				return
			}

			current.reset()
			setSwitchingTo(null)
			// The animal loads again, and AR places it first.
			setModelStatus('waiting')
			setPlaneFound(false)
			if (next === 'ar') {
				setPhase((value) => (value === 'ready' ? 'placing' : value))
			}
			setTarget(next)
		})
	}

	const offer360 = useSurfaceOffer(
		view === 'ar' &&
			!exiting &&
			phase === 'placing' &&
			!planeFound &&
			(auto || modelStatus === 'waiting'),
	)

	// The card isn't owned (or is now copied as owned): its decrypted files
	// were only for this duel. Every way out releases the AR view first.
	useEffect(() => clearDuelCache, [])

	useFocusEffect(
		useCallback(() => {
			const subscription = BackHandler.addEventListener(
				'hardwareBackPress',
				() => {
					leave()
					return true
				},
			)

			return () => subscription.remove()
		}, [leave]),
	)

	if (!duel) {
		// Reached without a scan (e.g. after a reload): nothing to play.
		return (
			<View
				className='flex-1 justify-center gap-4 bg-tinta px-5'
				style={{ paddingBottom: insets.bottom }}
			>
				<ScreenStatusBar style='light' />
				<CameraNotice message={s.duel.noLongerAvailable} />
				<Button title={s.duel.back} onPress={leave} />
			</View>
		)
	}

	const { card, questions, attempts } = duel
	const question = questions[index]
	const isLast = index === questions.length - 1
	const allAnswered = questions.every((q) => answers[q.id] !== undefined)
	const attemptsLabel = s.duel.attempts(attempts.left)

	// After a failed submit, the picked option shows ✓/✗ behind the dialog.
	// The correct option is never revealed here.
	const answerState = (
		questionId: number,
		answerId: number,
	): DuelAnswerState => {
		if (answers[questionId] !== answerId) return 'idle'

		const graded = result?.data.results.find(
			(item) => item.question_id === questionId,
		)

		if (!graded) return 'selected'

		return graded.is_correct ? 'correct' : 'incorrect'
	}

	const handleSubmit = async () => {
		if (isOffline) {
			notifyOffline()
			return
		}

		try {
			const response = await submit()

			// The header's points and level come from the profile: revalidate
			// it instead of adding the points here.
			if (response.data.outcome === 'won' && !debug) void refreshProfile()
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline()
				return
			}

			// 409: the server already graded this attempt (its response was
			// lost). Points are never guessed; the profile and deck show them.
			if (error instanceof ApiError && error.status === 409) {
				void refreshProfile()
				void refreshCards()
				setToast({
					type: 'warning',
					title: s.duel.alreadyReceivedTitle,
					message: s.duel.alreadyReceivedMessage,
				})
				return
			}

			setToast({
				title: s.duel.sendFailed,
				message: error instanceof Error ? error.message : s.duel.tryAgain,
			})
		}
	}

	const handleRetry = async () => {
		if (isOffline) {
			notifyOffline()
			return
		}

		setRetrying(true)

		try {
			const started = await retry()

			if (started.kind === 'started') {
				setIndex(0)
				setPhase('quiz')
				return
			}

			setToast({ title: s.duel.retryFailed, message: started.message })
		} catch (error) {
			if (isNetworkError(error)) {
				notifyOffline()
				return
			}

			setToast({
				title: s.duel.retryFailed,
				message: error instanceof Error ? error.message : s.duel.tryAgain,
			})
		} finally {
			setRetrying(false)
		}
	}

	// A-22 → A-26: the won card goes into the cached list so its view opens
	// right away, then the list revalidates.
	const takeCard = () => {
		const won = result?.data.card

		if (!won) {
			exit(() => router.replace('/deck'))
			return
		}

		void addOwnedCard(won)
		exit(() => router.replace(`/deck/${won.id}`))
	}

	const outcome = result?.data.outcome
	// Only before the quiz (placing and A-20), on the bottom edge like a
	// camera's modes. Once it starts, the duel keeps its view: a switch would
	// blank the screen and ask for the animal's place mid-question.
	const viewSwitch = showSwitch && view && phase !== 'quiz' && !result && (
		<AnimalViewSwitch
			value={switchingTo ?? view}
			onChange={(next) => switchView(next, true)}
			disabled={switchingTo !== null || exiting || leaving}
			className='mt-3 self-center'
		/>
	)
	const resultAttempts = result?.data.attempts
	const points = result?.data.points ?? null

	return (
		<View className='flex-1 bg-tinta'>
			<ScreenStatusBar style='light' />

			{exiting || view === null || graphics === null ? null : view === '360' ? (
				<Viewer360
					modelUrl={modelUrl}
					altitude={altitude}
					graphics={graphics}
					onModelLoaded={sceneProps.onModelLoaded}
					onModelError={sceneProps.onModelError}
				/>
			) : placement === null ? null : (
				<ViroARSceneNavigator
					autofocus
					// The animal's live shadow (ArLights, ArShadow).
					shadowsEnabled={graphics.arLiveShadow}
					initialScene={{ scene: ModelPlacementScene }}
					viroAppProps={sceneProps}
					style={{ flex: 1 }}
				/>
			)}

			{/* Over the camera: lets taps through to the AR view while placing. */}
			<View
				pointerEvents='box-none'
				className='absolute inset-0 px-5'
				style={{
					paddingTop: insets.top + 8,
					paddingBottom: insets.bottom + 24,
				}}
			>
				{/* TOP: back + stats */}
				<View
					pointerEvents='box-none'
					className='flex-row items-center justify-between gap-3'
				>
					<BackButton onPress={leave} variant='outline' position='relative' />

					{phase !== 'placing' && (
						<CardStats stats={card.stats} variant='pill' />
					)}
				</View>

				{phase === 'placing' && switching && (
					<CameraNotice
						message={
							switchingTo === '360' ? s.ar.opening360 : s.ar.openingCamera
						}
						className='mt-4'
					>
						<ActivityIndicator color={colors.lima} />
					</CameraNotice>
				)}

				{phase === 'placing' && !switching && offer360 && (
					<SurfaceOffer
						onAccept={() => switchView('360', false)}
						className='mt-4'
					/>
				)}

				{phase === 'placing' && !switching && !offer360 && (
					<CameraNotice
						icon={auto ? Target02Icon : Touch01Icon}
						message={
							model.downloading
								? s.ar.downloading
								: modelLoading || startingAr
									? s.ar.loadingAnimal(card.name)
									: !auto
										? s.ar.tapPlane(card.name)
										: planeFound
											? s.ar.aimFloor(card.name)
											: s.ar.findFloor
						}
						className='mt-4'
					>
						{(model.loading || modelLoading || startingAr) && (
							<ActivityIndicator color={colors.lima} />
						)}
					</CameraNotice>
				)}

				{/* A-20 BATALLA */}
				{phase === 'ready' && (
					<>
						<View className='mt-4 items-center gap-2 self-center rounded-2xl bg-tinta/[0.82] px-6 py-3'>
							<Text className='text-h1 text-blanco' accessibilityRole='header'>
								{card.name}
							</Text>
							{/* Badge is self-start; its wrapper is what gets centered. */}
							<View>
								<Badge tone='success' label={rarityLabel(s, card.rarity)} />
							</View>
						</View>

						<View pointerEvents='box-none' style={{ flex: 1 }} />

						{modelStatus === 'error' && (
							<CameraNotice
								message={s.duel.showFailed(card.name)}
								className='mb-3'
							/>
						)}

						<CameraNotice
							icon={SwordsIcon}
							message={s.duel.ready(card.name, attemptsLabel)}
						/>

						<Button
							title={s.duel.startDuel}
							icon={ArrowRight01Icon}
							iconPosition='leading'
							onPress={() => setPhase('quiz')}
							// The quiz waits for a switch to end.
							disabled={switching}
							className='mt-3'
						/>
					</>
				)}

				{/* A-21 QUIZ */}
				{phase === 'quiz' && question && (
					<>
						<View className='mt-3 rounded-2xl border-1.5 border-card-border bg-blanco p-4'>
							<View className='flex-row items-center justify-between gap-3'>
								<Text className='text-overline min-w-0 flex-1 text-esmeralda'>
									{s.duel.questionOf(index + 1, questions.length, card.name)}
								</Text>
								<Badge tone='success' label={attemptsLabel} />
							</View>

							<Text
								className='text-h3 mt-2 text-tinta'
								accessibilityRole='header'
							>
								{question.question}
							</Text>
						</View>

						<View pointerEvents='box-none' style={{ flex: 1 }} />

						<View accessibilityRole='radiogroup' className='gap-3'>
							{question.answers.map((option) => (
								<DuelAnswer
									key={option.id}
									label={option.answer}
									state={answerState(question.id, option.id)}
									// Graded answers are read-only until a retry.
									onPress={
										result ? undefined : () => choose(question.id, option.id)
									}
								/>
							))}
						</View>

						<View className='mt-4 flex-row gap-3'>
							{index > 0 && (
								<View style={{ flex: 1 }}>
									<Button
										title={s.duel.previous}
										variant='secondary'
										onPress={() => setIndex(index - 1)}
									/>
								</View>
							)}

							<View style={{ flex: 1 }}>
								{isLast ? (
									<Button
										title={s.duel.send}
										loading={submitting}
										disabled={!allAnswered || submitting || Boolean(result)}
										onPress={() => void handleSubmit()}
									/>
								) : (
									<Button
										title={s.duel.next}
										disabled={answers[question.id] === undefined}
										onPress={() => setIndex(index + 1)}
									/>
								)}
							</View>
						</View>
					</>
				)}

				{/* Placing has no bottom controls: the switch still goes to the edge. */}
				{phase === 'placing' && viewSwitch && (
					<View pointerEvents='box-none' style={{ flex: 1 }} />
				)}
				{viewSwitch}
			</View>

			{/* A-22 GANASTE */}
			<DuelDialog
				visible={outcome === 'won'}
				image={wonFace.uri}
				imageLook='card'
				imagePosition={wonFace.position}
				align='center'
				title={result?.message}
				primary={{
					title: s.duel.takeCard,
					icon: Cards01Icon,
					loading: exiting,
					onPress: takeCard,
				}}
				onRequestClose={takeCard}
			>
				{points && <DuelPoints points={points} />}
			</DuelDialog>

			{/* A-23 PERDISTE */}
			<DuelDialog
				visible={outcome === 'retry'}
				image={thumbnail}
				imagePosition={thumbnailPosition}
				align='center'
				title={result?.message}
				primary={{
					title: s.duel.retry,
					icon: Refresh01Icon,
					loading: retrying,
					onPress: () => void handleRetry(),
				}}
				// The failure is already counted: leaving needs no request.
				secondary={{
					title: s.duel.giveUp,
					icon: Flag02Icon,
					disabled: retrying,
					onPress: leave,
				}}
				onRequestClose={leave}
			>
				{resultAttempts && (
					<Badge
						tone='pending'
						dot
						label={s.duel.retriesOf(resultAttempts.left, resultAttempts.max)}
					/>
				)}
			</DuelDialog>

			{/* LOCKED: last attempt failed */}
			<DuelDialog
				visible={outcome === 'locked'}
				image={thumbnail}
				imagePosition={thumbnailPosition}
				align='center'
				title={result?.message}
				primary={
					result?.data.review
						? {
								title: s.duel.seeAnswers,
								icon: ArrowRight01Icon,
								onPress: () => exit(() => router.replace('/duel/review')),
							}
						: { title: s.duel.exit, onPress: leave }
				}
				secondary={
					result?.data.review
						? { title: s.duel.exit, onPress: leave }
						: undefined
				}
				onRequestClose={leave}
			>
				{resultAttempts?.locked_until && (
					<Badge
						tone='pending'
						dot
						label={s.duel.availableAt(
							formatUnlockTime(s, resultAttempts.locked_until),
						)}
					/>
				)}
			</DuelDialog>

			<Toast
				visible={toast !== null}
				type={toast?.type ?? 'error'}
				title={toast?.title}
				message={toast?.message ?? ''}
				onHide={hideToast}
			/>
		</View>
	)
}
