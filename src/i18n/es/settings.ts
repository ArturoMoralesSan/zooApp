// Configuración, Calidad gráfica and Almacenamiento.
export const settings = {
	title: 'Configuración',
	subtitle: 'Preferencias de la aplicación en este teléfono.',
	general: 'General',
	language: 'Idioma',
	// Empty in Spanish: only other languages need to say that the zoo's own
	// content (species, cards, duel questions) stays in Spanish.
	languageNote: '',
	languages: {
		system: {
			label: 'Como el teléfono',
			description:
				'Usa el idioma de tu teléfono si es español o inglés. Si es otro, inglés.',
		},
		es: { label: 'Español', description: 'La app en español.' },
		en: { label: 'English', description: 'La app en inglés.' },
	},
	appearance: 'Apariencia',
	appearanceSoon: 'El tema oscuro llegará pronto.',
	themes: {
		system: {
			label: 'Como el teléfono',
			description: 'Cambia entre claro y oscuro con tu teléfono.',
		},
		light: { label: 'Claro', description: 'Fondo claro siempre.' },
		dark: {
			label: 'Oscuro',
			description: 'Fondo oscuro, más cómodo de noche.',
		},
	},
	arAnd3d: 'Realidad aumentada y 3D',
	noArTitle: 'Tu teléfono no es compatible con AR',
	noArMessage:
		'Verás a los animales en la vista 360°. La calidad gráfica también se aplica ahí.',
	animalView: 'Vista de los animales',
	animalViewSubtitle:
		'Cómo se abre el animal en realidad aumentada o en la vista 360°. Tarjetas y duelos guardan cada uno su elección.',
	animalViewSummary: (cards: string, duels: string) =>
		`Tarjetas: ${cards} · Duelos: ${duels}`,
	animalViewShort: { ar: 'AR', '360': '360°' },
	cardsView: 'Tarjetas',
	cardsViewNote:
		'Al abrir un animal de tu colección. También puedes cambiarla en la propia vista.',
	duelsView: 'Duelos',
	duelsViewNote:
		'La vista 360° no necesita buscar una superficie ni usar la cámara, así respondes con más calma. También puedes cambiarla en el duelo antes de empezar el cuestionario.',
	animalViewNoAr: 'Vista 360° (este teléfono no tiene AR)',
	animalViews: {
		ar: {
			label: 'Realidad aumentada (AR)',
			description: 'El animal aparece en la cámara, junto a ti.',
		},
		'360': {
			label: 'Vista 360°',
			description:
				'El animal aparece en una sabana virtual. No necesita cámara ni espacio libre.',
		},
	},
	placement: 'Colocación del animal',
	placementUnavailable: 'No disponible en este teléfono',
	placementDescription: 'Cómo aparece el animal al abrir la cámara en AR.',
	placements: {
		plane: {
			label: 'En una superficie',
			description:
				'Elige tú dónde ponerlo: toca una de las superficies que marca la cámara.',
		},
		auto: {
			label: 'Automática',
			description:
				'El animal aparece en el primer suelo que encuentre la cámara.',
		},
	},
	experimental: 'Experimental',
	recommended: 'Recomendada',
	graphics: 'Calidad gráfica',
	graphicsLevels: {
		auto: { label: 'Automática', description: 'Se ajusta a tu teléfono.' },
		high: {
			label: 'Alta',
			description:
				'Sombras en tiempo real y la sabana completa en la vista 360°.',
		},
		medium: {
			label: 'Media',
			description:
				'La sabana y su sombra en la vista 360°, sin sombra en tiempo real en AR: la cámara abre sin trabarse.',
		},
		saver: {
			label: 'Ahorro',
			description:
				'Sin sombras en tiempo real y un suelo simple: carga más rápido y gasta menos batería.',
		},
		custom: {
			label: 'Personalizada',
			description: 'Elige tú cada efecto, abajo.',
		},
	},
	graphicsAutoPicks: (level: string) =>
		`Se ajusta a tu teléfono. En este: ${level}.`,
	storage: 'Almacenamiento',
	spaceAndDownloads: 'Espacio y descargas',
	inUse: (size: string) => `${size} en uso`,
	// Calidad gráfica
	graphicsSubtitle:
		'Cómo se ven los animales en AR y en la vista 360°. Baja la calidad si tu teléfono va lento o se calienta.',
	ar: 'Realidad aumentada',
	daylight: 'Luz natural',
	daylightDescription:
		'Luz de sol que da volumen al animal. Apagada se ve plano.',
	floorShadow: 'Sombra en el suelo',
	arShadowDescription: 'El animal proyecta su sombra sobre el piso real.',
	blob: 'Sombra bajo las patas',
	blobDescription: 'Una sombra suave que lo apoya en el suelo. Casi no gasta.',
	view360: 'Vista 360°',
	scenario: 'Escenario de la sabana',
	scenarioDescription:
		'Plantas, rocas y cielo. Apagado, el animal aparece sobre un suelo simple y carga más rápido.',
	shadow360Description: 'La sombra del animal en tiempo real.',
	shadow360NeedsScenario: 'Necesita el escenario de la sabana.',
	graphicsNote:
		'Los cambios se aplican la próxima vez que abras la cámara AR o la vista 360°. El selfie no cambia.',
	load: {
		low: { label: 'Bajo', hint: 'Ligero: ideal si tu teléfono se calienta.' },
		medium: {
			label: 'Medio',
			hint: 'Un buen equilibrio para la mayoría de los teléfonos.',
		},
		high: { label: 'Alto', hint: 'Se ve mejor, pero gasta más batería.' },
	},
	estimatedLoad: 'Consumo estimado',
	estimatedLoadLabel: (level: string) => `Consumo estimado: ${level}`,
	// Almacenamiento
	storageSubtitle:
		'Lo que ZooApp guarda en tu teléfono para usarse sin conexión.',
	offline: 'Sin conexión',
	offlineSubtitle:
		'Descárgalo en casa y úsalo en el zoológico sin gastar datos.',
	zooDeckPack: 'Paquete ZooDeck',
	zooDeckPackDescription: (size: string) => `${size} · tus tarjetas ganadas`,
	onThisPhone: 'En este teléfono',
	tempFiles: 'Archivos temporales',
	tempFilesDescription: (size: string) =>
		`${size} · se vuelven a crear al usar la app`,
	clearTemp: 'Liberar archivos temporales',
	notDeleted: 'Tus tarjetas y descargas no se borran.',
	clearedTitle: 'Espacio liberado',
	clearedMessage: 'Se borraron los archivos temporales.',
	appUses: (size: string) => `ZooApp usa ${size}`,
	freeOnPhone: (size: string) => `${size} libres en tu teléfono`,
	spaceUsed: (size: string) => `Espacio usado: ${size}`,
	categories: {
		cards: 'Paquete ZooDeck',
		cache: 'Archivos temporales',
	},
}
