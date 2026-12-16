// AR, 360° and selfie views: prompts over the camera and their controls.
export const ar = {
	opening360: 'Abriendo la Vista 360°…',
	openingCamera: 'Abriendo la cámara…',
	closingView: 'Cerrando la vista…',
	closingCamera: 'Cerrando la cámara…',
	downloading: 'Descargando el animal…',
	loadingAnimal: (name: string) => `Cargando a ${name}…`,
	tapPlane: (name: string) => `Toca el plano donde quieras colocar a ${name}.`,
	tapPlanePart: (name: string) =>
		`Toca la parte del plano donde quieras colocar a ${name}.`,
	aimFloor: (name: string) => `Apunta al suelo donde quieras a ${name}.`,
	findFloor: 'Mueve el teléfono despacio para encontrar el suelo.',
	noModel: 'Esta tarjeta aún no tiene modelo 3D.',
	loadFailedBack: (name: string) =>
		`No pudimos cargar a ${name}. Vuelve e inténtalo de nuevo.`,
	loadFailedRestart: (name: string) =>
		`No pudimos cargar a ${name}. Toca reiniciar para intentarlo de nuevo.`,
	placeElsewhere: (name: string) =>
		`Toca reiniciar para colocar a ${name} en otro lugar.`,
	unsupportedPrefix: 'Tu teléfono no es compatible con AR. ',
	hint360: (name: string) =>
		`Vista 360°: mueve el teléfono para mirar alrededor y arrastra para girar a ${name}.`,
	hint360Fixed: (name: string) => `Vista 360°: arrastra para girar a ${name}.`,
	recenter: 'Centrar vista',
	placeAgain: 'Colocar de nuevo',
	selfie: 'Selfie',
	photoFailedTitle: 'No se pudo tomar la foto',
	photoFailedMessage:
		'Inténtalo de nuevo. Si sigue fallando, vuelve a abrir la cámara.',
	cameraDeniedTitle: 'Sin permiso de cámara',
	cameraDeniedMessage: (name: string) =>
		`Para ver a ${name} en AR, permite la cámara. Si no te lo pregunta, actívala en los ajustes de Android.`,
	// iOS asks only once: after a refusal the camera is turned on in Settings.
	cameraDeniedMessageIos: (name: string) =>
		`Para ver a ${name} en AR, permite la cámara en Ajustes > ZooApp.`,
	openSettings: 'Abrir Ajustes',
	takePhoto: 'Tomar foto',
	loading360: 'Cargando la vista 360°',
	surfaceDetected: 'Superficie detectada',
	noSurface: '¿No encuentras una superficie?',
	view360: 'Ver en 360°',
	// Selfie
	selfieUnsupported: 'Tu teléfono no es compatible con la selfie en AR.',
	selfieNoCamera:
		'Sin permiso de cámara. Actívalo en los ajustes del teléfono para tomarte una selfie.',
	selfieHint: (name: string) =>
		`Arrastra a ${name} para moverlo, pellizca para cambiar su tamaño y gira con dos dedos. Tócalo para animarlo.`,
	selfieGestures:
		'Arrastra para mover al animal, pellizca para cambiar su tamaño y tócalo para animarlo',
	selfieWith: (name: string) => `Selfie con ${name}`,
	hideGrid: 'Ocultar cuadrícula',
	showGrid: 'Mostrar cuadrícula',
	viewInAr: 'Ver en AR',
	// Photo
	photoWith: (name: string) => `Foto con ${name}`,
	withName: (name: string) => `Con ${name}`,
	zoo: 'Zoológico Sahuatoba',
	zooArea: (area: string) => `Zoológico Sahuatoba · ${area}`,
	zooLogo: 'Logo del Zoológico Sahuatoba',
	likePhoto: '¿Te gusta tu foto?',
	retake: 'Repetir',
	usePhoto: 'Usar foto',
	noGalleryPermission: 'Sin permiso para guardar en la galería',
	shareDialog: 'Comparte tu foto',
}
