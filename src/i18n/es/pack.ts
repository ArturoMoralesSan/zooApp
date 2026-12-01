// The offline card pack: its summary, files and the download screen.
export const pack = {
	title: 'Paquete sin conexión',
	subtitle:
		'Descarga las tarjetas en casa y usa ZooDeck en el zoológico sin gastar datos. Las que no has ganado siguen ocultas.',
	offline: 'Conéctate a internet para revisar el paquete.',
	// Summary line
	downloadingPercent: (percent: number) => `Descargando… ${percent} %`,
	noSpace: 'No hay espacio suficiente',
	checking: 'Revisando el paquete…',
	connectToSee: 'Conéctate para ver el paquete',
	downloadOnWifi: (size: string) => `Descarga tus tarjetas en Wi-Fi · ${size}`,
	ready: 'Listo para tu visita',
	filesFailed: (count: number) =>
		`${count} ${count === 1 ? 'archivo' : 'archivos'} con error · se reintentará`,
	updates: (count: number) =>
		`${count} ${count === 1 ? 'actualización' : 'actualizaciones'}`,
	missingFiles: (count: number) =>
		`Faltan ${count} ${count === 1 ? 'archivo' : 'archivos'}`,
	// Files
	kinds: {
		model: 'Modelo 3D',
		card_image: 'Tarjeta',
		thumbnail: 'Miniatura',
	},
	downloaded: 'Descargado',
	downloadingFile: (percent: number) => `Descargando ${percent} %`,
	updateAvailable: 'Actualización disponible',
	errorRetry: 'Error · se reintentará',
	noSpaceShort: 'Sin espacio',
	queued: 'En cola',
	pending: 'Pendiente',
	downloadingOf: (index: number, total: number) =>
		`Descargando ${index} de ${total}`,
	readyShort: 'Listo',
	// After a download or a check
	checkFailedTitle: 'No pudimos revisar el paquete',
	checkFailedMessage:
		'El servidor no responde. Inténtalo de nuevo en un momento.',
	upToDateTitle: 'Todo está al día',
	noUpdates: 'No hay actualizaciones nuevas.',
	waitingTitle: 'Esperando al Wi-Fi',
	waitingMessage: 'Las descargas empiezan al conectarte a Wi-Fi.',
	noSpaceMessage: 'Libera espacio en tu teléfono e inténtalo de nuevo.',
	someMissingTitle: 'Faltaron algunos archivos',
	someMissingMessage: (count: number) =>
		`${count === 1 ? '1 archivo no se descargó' : `${count} archivos no se descargaron`}. Se reintentará automáticamente.`,
	readyTitle: 'Paquete listo',
	downloadedCount: (count: number) =>
		count === 1
			? 'Se descargó 1 archivo.'
			: `Se descargaron ${count} archivos.`,
	// Screen
	checkUpdates: 'Buscar actualizaciones',
	downloadAll: 'Descargar todo',
	updateNow: 'Actualizar ahora',
	downloadMissing: 'Descargar lo que falta',
	nothingYet: 'Aún no hay nada descargado',
	progress: (
		done: number,
		total: number,
		doneSize: string,
		totalSize: string,
	) => `${done} de ${total} archivos · ${doneSize} de ${totalSize}`,
	progressLabel: 'Paquete descargado',
	lastChecked: (ago: string) => `Última revisión: ${ago}`,
	neverChecked: 'Aún no se ha revisado',
	useCellular: 'Usar datos móviles para actualizar',
	useCellularDescription: 'Si está apagado, las descargas esperan al Wi-Fi.',
	cards: 'Tarjetas',
	cardsCount: (cards: number, files: number) =>
		`${cards} tarjetas · ${files} archivos`,
	hideFiles: 'Ocultar archivos',
	showFiles: 'Ver archivos',
	freeSpace: 'Liberar espacio',
	allDownloaded: 'Todo descargado',
	toDownload: 'Por descargar',
	readyForVisit: 'Tus tarjetas están listas para la visita',
	onCellular: 'Estás usando datos móviles',
	betterOnWifi: 'Mejor con Wi-Fi',
	useCellularTitle: '¿Usar datos móviles?',
	useCellularMessage: (size: string) =>
		`La descarga usará ${size} de tus datos. En Wi-Fi no gastas datos.`,
	downloadWithData: 'Descargar con datos',
	waitForWifi: 'Esperar al Wi-Fi',
	freeSpaceTitle: '¿Liberar espacio?',
	freeSpaceMessage: (size: string) =>
		`Se borran ${size} del teléfono. Tus tarjetas no se pierden, pero sin conexión no podrás verlas hasta descargarlas otra vez.`,
	cancel: 'Cancelar',
	// A card's row
	hiddenCard: 'Tarjeta por descubrir',
	hideCardFiles: 'Oculta sus archivos',
	showCardFiles: 'Muestra sus archivos',
	// Card in ZooDeck and the intro
	packDownload: 'Descarga del paquete',
	introTitle: 'Prepara tu visita',
	introMessage:
		'Descarga las tarjetas en casa. En el zoológico verás a los animales en AR y tu colección sin gastar datos, incluso sin señal.',
	introCellular: (size: string) =>
		`Estás usando datos móviles. La descarga ocupa ${size}.`,
	introSize: (size: string) => `Ocupa ${size}. Puedes borrarlo cuando quieras.`,
	introDownloadData: (size: string) => `Descargar con datos · ${size}`,
	introDownloadNow: (size: string) => `Descargar ahora · ${size}`,
	later: 'Más tarde',
}
