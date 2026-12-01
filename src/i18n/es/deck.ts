// Mi Deck: the collection, a card's 3D view and sharing a photo.
export const deck = {
	title: 'Mi Deck',
	subtitle: 'Las tarjetas que has ganado en tus duelos.',
	ownedTab: (count: number) => `Obtenidos · ${count}`,
	allTab: (count: number) => `Todos · ${count}`,
	search: 'Buscar tarjeta',
	loadingCards: 'Cargando tus tarjetas…',
	cardsError: 'No pudimos cargar tus tarjetas',
	noResultsTitle: 'No encontramos tarjetas',
	noResultsMessage: 'Intenta con otro nombre.',
	emptyTitle: 'Aún no tienes tarjetas',
	emptyMessage:
		'Escanea el QR de un recinto y gana el duelo para obtener tu primera tarjeta.',
	undiscovered: 'Tarjeta sin descubrir',
	undiscoveredShort: 'Sin descubrir',
	carouselItem: (name: string, position: number, total: number) =>
		`${name}, tarjeta ${position} de ${total}`,
	stats: {
		astucia: 'Astucia',
		rapidez: 'Rapidez',
		fuerza: 'Fuerza',
	},
	openMap: 'Abrir mapa interactivo',
	viewModel: 'Ver modelo 3D',
	viewCard: 'Ver tarjeta',
	// Card view
	loadingCard: 'Cargando tu tarjeta…',
	cardError: 'No pudimos cargar tu tarjeta',
	notFoundTitle: 'No encontramos esta tarjeta',
	notFoundMessage: 'Gana su duelo para verla en tu deck.',
	modelHint: 'Arrastra para girar · toca para animar',
	cardHint: 'Arrastra para girar la tarjeta',
	modelGesture: 'Arrastra para girarlo, toca para animarlo',
	selfieUnavailableHint: 'No disponible: tu teléfono no es compatible con AR.',
	tapModelTitle: 'Toca el modelo',
	tapModelMessage: (name: string | null) =>
		`Toca a ${name ?? 'el animal'} para verlo en movimiento y vuelve a tocarlo para pausarlo.`,
	selfieUnavailableTitle: 'Selfie no disponible',
	selfieUnavailableMessage:
		'La selfie usa realidad aumentada (AR) y tu teléfono no es compatible. Puedes ver al animal en la vista 360°.',
	retry: 'Reintentar',
	swipeHint: (index: number, total: number) =>
		`Desliza para ver tus otras tarjetas · ${index} de ${total}`,
	loadFailed: (name: string) => `No pudimos cargar a ${name}.`,
	// Photo
	photoSavedTitle: 'Foto guardada',
	photoSavedMessage: 'La encuentras en la galería de tu teléfono.',
	saveFailed: 'No se pudo guardar',
	allowSaving:
		'Permite que ZooApp guarde fotos en los ajustes del teléfono e inténtalo de nuevo.',
	tryAgainSoon: 'Inténtalo de nuevo en un momento.',
	shareFailed: 'No se pudo compartir',
	shareFailedMessage:
		'Inténtalo de nuevo, o guárdala en la galería y compártela desde ahí.',
	shareTitle: 'Comparte tu foto',
	photoLabel: 'Tu foto con el marco del zoológico',
	share: 'Compartir',
	shareApps: 'Instagram, WhatsApp o cualquier app de tu teléfono.',
	saved: 'Guardada en tu galería',
	save: 'Guardar en galería',
}
