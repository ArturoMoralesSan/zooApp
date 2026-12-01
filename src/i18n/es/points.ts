// Points, levels and point seasons.
export const points = {
	noPoints: 'Sin puntos',
	pts: (points: string) => `${points} pts`,
	// What a season changed in an action's points. Every subject is feminine
	// in Spanish ("esta carta", "esta compra", "esta donación").
	subjects: {
		card: 'carta',
		purchase: 'compra',
		donation: 'donación',
	},
	seasonNoPoints: (subject: string, base: string) =>
		`Esta temporada, esta ${subject} no da puntos. Normalmente da ${base}.`,
	seasonChanged: (subject: string, awarded: string, base: string) =>
		`Esta ${subject} da ${awarded} puntos en lugar de ${base}.`,
	youEarned: (points: string) => `Ganaste ${points} puntos.`,
	totalSentence: (points: string) => `Total: ${points} puntos.`,
	levelUpSentence: (level: string) => `Subiste a nivel ${level}.`,
	toNextSentence: (points: string, level: string) =>
		`Te faltan ${points} puntos para ${level}.`,
	levelUp: (level: string) => `¡Subiste a nivel ${level}!`,
	earned: 'Puntos ganados',
	pointsWord: 'puntos',
	total: (points: string) => `Total: ${points} puntos`,
	levelSuffix: (level: string) => ` · Nivel ${level}`,
	progressToNext: 'Progreso al siguiente nivel',
	// "Te faltan **150** puntos para **Plata**": the text around the two bold
	// values, in order.
	toNext: { before: 'Te faltan ', middle: ' puntos para ', after: '' },
	season: 'Temporada de puntos',
	seasonLabel: (title: string) => `Temporada de puntos: ${title}`,
	seeChanges: 'Ver cambios',
	closeSeasonNotice: 'Cerrar aviso de temporada',
	noticeClosedTitle: 'Aviso cerrado',
	noticeClosedMessage:
		'Puedes ver los cambios de la temporada en MiZoo, en tu nivel.',
	up: 'Sube',
	down: 'Baja',
	changeLabel: (label: string, now: string, base: string) =>
		`${label}: ${now}, normalmente ${base}`,
	// Season screen
	seasonSubtitle: 'Así cambian los puntos mientras dure.',
	loadingSeason: 'Cargando la temporada…',
	seasonError: 'No pudimos cargar la temporada',
	noSeasonTitle: 'No hay temporada activa',
	noSeasonMessage: 'Por ahora cada acción da sus puntos de siempre.',
	upCount: (count: number) => `${count} ${count === 1 ? 'sube' : 'suben'}`,
	downCount: (count: number) => `${count} ${count === 1 ? 'baja' : 'bajan'}`,
	cardRarity: (rarity: string) => `Carta ${rarity.toLowerCase()}`,
	cards: 'Cartas',
	cardsSubtitle: (summary: string) => `Al capturar una carta · ${summary}`,
	otherActions: 'Otras acciones',
	seasonFootnote:
		'Lo que no aparece aquí da sus puntos de siempre. Los puntos que ganas te los confirmamos al completar cada acción.',
	seasonNoChanges:
		'Esta temporada no cambia los puntos: cada acción da sus puntos de siempre.',
}
