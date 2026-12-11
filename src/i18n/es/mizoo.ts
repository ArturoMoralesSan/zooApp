// MiZoo: level, collection, species and how to earn points.
export const mizoo = {
	speciesOfTheDay: 'Especie del día',
	speciesOfTheDayLabel: (name: string) => `Especie del día: ${name}`,
	yourCollection: 'Tu colección',
	seeAll: 'Ver todas',
	loadingCollection: 'Cargando tu colección…',
	collectionError: 'No pudimos cargar tu colección',
	noCardsTitle: 'Aún no hay tarjetas',
	noCardsMessage:
		'Escanea el QR de la placa de un recinto y gana tu primera tarjeta.',
	species: 'Especies',
	speciesCount: (count: number) => `${count} especies en el zoológico`,
	loadingSpecies: 'Cargando especies…',
	speciesError: 'No pudimos cargar las especies',
	noSpeciesTitle: 'No hay especies',
	noSpeciesMessage: 'Pronto conocerás a los habitantes del zoológico.',
	howToEarn: 'Cómo ganar puntos',
	// Collection card
	ownedOfTotal: (owned: number, total: number) =>
		`${owned} de ${total} tarjetas`,
	captured: 'Tarjetas capturadas',
	ownedShort: (owned: number, total: number) => `${owned} de ${total}`,
	complete: '¡Completaste tu colección!',
	captureMore: 'Gana duelos en el zoológico para capturar más.',
	seeCollection: 'Ver mi colección',
	captureNext: 'Captura tu próxima tarjeta',
	// How to earn points
	steps: [
		{
			title: 'Encuentra un código QR',
			text: 'Búscalo en el recinto de un animal del zoológico.',
		},
		{ title: 'Gana su duelo', text: 'Responde las preguntas sobre el animal.' },
		{ title: 'Captura su tarjeta', text: 'Suma puntos y sube de nivel.' },
	],
	stepLabel: (index: number, title: string, text: string) =>
		`Paso ${index}: ${title}. ${text}`,
	seeSeason: 'Ver la temporada de puntos',
	// Level card
	levelLabel: (level: string, points: string) =>
		`Nivel actual ${level}, ${points} puntos`,
	currentLevel: 'Nivel actual',
	points: 'Puntos',
	// See more tile
	moreSpecies: (count: number) =>
		`${count} ${count === 1 ? 'especie más' : 'especies más'}`,
	seeMore: 'Ver más',
	seeMoreLabel: (label: string) => `Ver más, ${label}`,
}
