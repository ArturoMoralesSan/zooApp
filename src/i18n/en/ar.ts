import type { Strings } from '@/i18n/es'

export const ar: Strings['ar'] = {
	opening360: 'Opening the 360° view…',
	openingCamera: 'Opening the camera…',
	closingView: 'Closing the view…',
	closingCamera: 'Closing the camera…',
	downloading: 'Downloading the animal…',
	loadingAnimal: (name) => `Loading ${name}…`,
	tapPlane: (name) => `Tap the surface where you want to place ${name}.`,
	tapPlanePart: (name) =>
		`Tap the part of the surface where you want to place ${name}.`,
	aimFloor: (name) => `Point at the floor where you want ${name}.`,
	findFloor: 'Move your phone slowly to find the floor.',
	noModel: "This card doesn't have a 3D model yet.",
	loadFailedBack: (name) => `We couldn't load ${name}. Go back and try again.`,
	loadFailedRestart: (name) =>
		`We couldn't load ${name}. Tap restart to try again.`,
	placeElsewhere: (name) => `Tap restart to place ${name} somewhere else.`,
	unsupportedPrefix: "Your phone doesn't support AR. ",
	hint360: (name) =>
		`360° view: move your phone to look around and drag to turn ${name}.`,
	hint360Fixed: (name) => `360° view: drag to turn ${name}.`,
	recenter: 'Recenter view',
	placeAgain: 'Place again',
	selfie: 'Selfie',
	photoFailedTitle: "Couldn't take the photo",
	photoFailedMessage: 'Try again. If it keeps failing, open the camera again.',
	cameraDeniedTitle: 'No camera permission',
	cameraDeniedMessage: (name) =>
		`To see ${name} in AR, allow the camera. If you aren't asked, turn it on in Android settings.`,
	cameraDeniedMessageIos: (name) =>
		`To see ${name} in AR, allow the camera in Settings > ZooApp.`,
	openSettings: 'Open Settings',
	takePhoto: 'Take photo',
	loading360: 'Loading the 360° view',
	surfaceDetected: 'Surface detected',
	noSurface: "Can't find a surface?",
	view360: 'View in 360°',
	selfieUnsupported: "Your phone doesn't support the AR selfie.",
	selfieNoCamera:
		'No camera permission. Turn it on in your phone settings to take a selfie.',
	selfieHint: (name) =>
		`Drag ${name} to move it, pinch to resize it and turn it with two fingers. Tap it to animate it.`,
	selfieGestures:
		'Drag to move the animal, pinch to resize it and tap it to animate it',
	selfieWith: (name) => `Selfie with ${name}`,
	hideGrid: 'Hide grid',
	showGrid: 'Show grid',
	viewInAr: 'View in AR',
	photoWith: (name) => `Photo with ${name}`,
	withName: (name) => `With ${name}`,
	zoo: 'Zoológico Sahuatoba',
	zooArea: (area) => `Zoológico Sahuatoba · ${area}`,
	zooLogo: 'Zoológico Sahuatoba logo',
	likePhoto: 'Do you like your photo?',
	retake: 'Retake',
	usePhoto: 'Use photo',
	noGalleryPermission: 'No permission to save to the gallery',
	shareDialog: 'Share your photo',
}
