// ZooDeck tab, duel map, QR scanner, the duel and its answers.
export const duel = {
	// ZooDeck tab
	saveDataTitle: 'Ahorra datos en tu visita',
	saveDataMessage: 'Descarga el paquete en casa con Wi-Fi.',
	myCollection: 'Mi colección',
	ownedOfTotal: (owned: number, total: number) =>
		`${owned} de ${total} tarjetas`,
	seeAll: 'Ver todas',
	loadingCollection: 'Cargando tu colección…',
	collectionError: 'No pudimos cargar tu colección',
	noCardsTitle: 'Aún no hay tarjetas',
	noCardsMessage:
		'Escanea el QR de la placa de un recinto para retar al animal y ganar su tarjeta.',
	debugTitle: 'Duelo de prueba',
	debugDescription: 'Quiz falso sin QR ni AR que termina en la vista 3D.',
	scanQr: 'Escanear QR',
	scanQrDescription: 'Escanea la placa de un recinto y reta al animal.',
	duels: 'Duelos',
	duelsDescription: 'Reta a los animales del zoológico y gana su tarjeta.',
	// Duel map
	loadingMap: 'Cargando mapa…',
	mapError: 'No pudimos cargar el mapa',
	removeRoute: 'Quitar ruta',
	howToGetThere: 'Cómo llegar',
	noAnimals: 'Aún no hay animales para retar. Vuelve pronto.',
	challengeTitle: 'Reta a los animales',
	challengeMessage:
		'Encuentra su recinto, escanea el QR de la placa y gana su tarjeta.',
	myDeck: 'Mi Deck',
	distanceAway: (distance: string) => `a ${distance}`,
	// Card status on the map
	inCollection: 'En tu colección',
	locked: 'Bloqueada',
	available: 'Disponible',
	availableAt: (time: string) => `Disponible: ${time}`,
	noAttempts: 'Sin intentos por ahora',
	attemptsOf: (left: number, max: number) => `${left} de ${max} intentos`,
	// Why no duel can start
	visit: {
		location_required: {
			title: 'Activa tu ubicación',
			message: 'La usamos para saber si estás en el zoológico.',
		},
		outside_zoo: {
			title: 'Acércate al zoológico',
			message: 'Los duelos se juegan dentro del zoológico.',
		},
		no_ticket: {
			title: 'Necesitas un boleto para hoy',
			message: 'Con tu boleto del día puedes retar a los animales.',
		},
	},
	// The scanner's dialog titles for the same reasons.
	visitTitles: {
		location_required: 'Activa tu ubicación',
		outside_zoo: 'Estás fuera del zoológico',
		no_ticket: 'Necesitas un boleto para hoy',
	},
	allowLocation: 'Permitir ubicación',
	buyTicket: 'Comprar boleto',
	retryLocation: 'Reintentar ubicación',
	// Scanner
	startFailed: 'No pudimos iniciar el duelo.',
	aimAtPlate: 'Apunta a la placa del recinto. El QR se escanea solo.',
	cameraNeeded: 'Necesitamos tu cámara para escanear el código QR del recinto.',
	allowCamera: 'Permitir cámara',
	openSettings: 'Abrir ajustes',
	notDetected: '¿No lo detecta? Acércate a 30 cm',
	newDuel: 'Nuevo duelo',
	challenged: (name: string) => `${name} te ha retado a un duelo`,
	answerToWin: 'Responde sus preguntas para ganar su tarjeta.',
	accept: 'Aceptar',
	reject: 'Rechazar',
	seeCard: 'Ver tarjeta',
	keepScanning: 'Seguir escaneando',
	comeBackLater: 'Vuelve más tarde',
	couldNotStart: 'No pudimos iniciar el duelo',
	// Duel
	noLongerAvailable:
		'Este duelo ya no está disponible. Escanea el QR del recinto otra vez.',
	back: 'Volver',
	attempts: (count: number) =>
		`${count} ${count === 1 ? 'intento' : 'intentos'}`,
	alreadyReceivedTitle: 'Ya recibimos tus respuestas',
	alreadyReceivedMessage: 'Revisa tu colección y tus puntos.',
	sendFailed: 'No pudimos enviar tus respuestas',
	tryAgain: 'Inténtalo de nuevo.',
	retryFailed: 'No pudimos reintentar',
	showFailed: (name: string) =>
		`No pudimos mostrar a ${name}, pero puedes jugar el duelo.`,
	ready: (name: string, attempts: string) =>
		`${name} está listo. Tienes ${attempts} para ganar su tarjeta.`,
	startDuel: 'Empezar duelo',
	questionOf: (index: number, total: number, name: string) =>
		`Pregunta ${index} de ${total} · ${name}`,
	previous: 'Anterior',
	send: 'Enviar',
	next: 'Siguiente',
	takeCard: 'Tomar tarjeta',
	retry: 'Reintentar',
	giveUp: 'Rendirte',
	retriesOf: (left: number, max: number) => `Reintentos: ${left} de ${max}`,
	seeAnswers: 'Ver respuestas',
	exit: 'Salir',
	answerCorrect: ', correcta',
	answerIncorrect: ', incorrecta',
	noDuel: 'No hay un duelo en curso.',
	sending: 'Ya estamos enviando tus respuestas.',
	// Review
	answers: 'Respuestas',
	questionNumber: (index: number, total: number) =>
		`Pregunta ${index} de ${total}`,
	answersSubtitle: (name: string) =>
		`Las respuestas correctas de tu último intento con ${name}.`,
	noAnswersTitle: 'No hay respuestas para mostrar',
	noAnswersMessage: 'Escanea el QR del recinto para volver a jugar.',
	backToZooDeck: 'Volver a ZooDeck',
}
