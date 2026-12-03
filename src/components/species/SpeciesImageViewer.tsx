import { useStrings } from '@/hooks/useStrings'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import type { SpeciesDetail, SpeciesImage } from '@/types/species'
import { useEffect, useRef } from 'react'
import {
	FlatList,
	Image,
	Modal,
	type NativeScrollEvent,
	type NativeSyntheticEvent,
	Pressable,
	ScrollView,
	Text,
	useWindowDimensions,
	View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useOverlayStatusBar } from '@/hooks/useOverlayStatusBar'

type SpeciesImageViewerProps = {
	selectedImage: SpeciesImage | null
	// Every photo of the species, in gallery order.
	images: SpeciesImage[]
	species: SpeciesDetail
	onSelect: (image: SpeciesImage) => void
	onClose: () => void
}

// A-12: full-screen Tinta viewer with "i de n", close, thumbnails and a
// "Cerrar" button. Swiping the photo sideways moves to the next or previous one.
export function SpeciesImageViewer({
	selectedImage,
	images,
	species,
	onSelect,
	onClose,
}: SpeciesImageViewerProps) {
	const s = useStrings()
	const shown = useOverlayStatusBar(selectedImage !== null)
	const insets = useSafeAreaInsets()
	const { width } = useWindowDimensions()
	const index = images.findIndex((image) => image.url === selectedImage?.url)
	const pager = useRef<FlatList<SpeciesImage>>(null)

	// A thumbnail tap (or reopening on another photo) moves the pager there;
	// after a swipe the pager is already on it, so nothing moves.
	useEffect(() => {
		if (index >= 0) {
			pager.current?.scrollToOffset({ offset: index * width, animated: true })
		}
	}, [index, width])

	const handleSwipeEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		const page = Math.round(event.nativeEvent.contentOffset.x / width)
		const image = images[page]

		if (image && page !== index) onSelect(image)
	}

	return (
		<Modal
			visible={shown}
			transparent
			animationType='fade'
			statusBarTranslucent
			navigationBarTranslucent
			onRequestClose={onClose}
		>
			<View
				className='flex-1 bg-tinta px-5'
				style={{
					paddingTop: insets.top + 8,
					paddingBottom: insets.bottom + 20,
				}}
			>
				<View className='flex-row items-center justify-between'>
					<Text className='font-sans-bold text-[14px] text-blanco'>
						{index >= 0 ? s.species.photoOf(index + 1, images.length) : ''}
					</Text>

					<IconButton
						icon={Cancel01Icon}
						variant='outline'
						onPress={onClose}
						accessibilityLabel={s.common.close}
					/>
				</View>

				<View className='-mx-5 flex-1'>
					{selectedImage && (
						<FlatList
							ref={pager}
							testID='species-image-pager'
							data={images}
							keyExtractor={(image) => String(image.id)}
							horizontal
							pagingEnabled
							showsHorizontalScrollIndicator={false}
							initialScrollIndex={Math.max(index, 0)}
							getItemLayout={(_, i) => ({
								length: width,
								offset: width * i,
								index: i,
							})}
							onMomentumScrollEnd={handleSwipeEnd}
							renderItem={({ item }) => (
								<View className='justify-center' style={{ width }}>
									<Image
										source={{ uri: item.url }}
										className='h-[70%] w-full'
										resizeMode='contain'
										accessibilityLabel={item.alt_text || species.common_name}
									/>
								</View>
							)}
						/>
					)}
				</View>

				{images.length > 1 && (
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						className='mb-5 grow-0'
						contentContainerClassName='grow justify-center gap-2'
					>
						{images.map((image, i) => (
							<Pressable
								key={image.id}
								onPress={() => onSelect(image)}
								accessibilityRole='imagebutton'
								accessibilityLabel={s.species.photoLabel(i + 1, images.length)}
								accessibilityState={{ selected: i === index }}
								className={`h-14 w-14 overflow-hidden rounded-xl border-2 ${i === index ? 'border-lima' : 'border-transparent opacity-70'}`}
							>
								<Image
									source={{ uri: image.url }}
									className='h-full w-full'
									resizeMode='cover'
								/>
							</Pressable>
						))}
					</ScrollView>
				)}

				<Button title={s.common.close} variant='secondary' onPress={onClose} />
			</View>
		</Modal>
	)
}
