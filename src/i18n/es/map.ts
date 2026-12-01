// The interactive map and its routes.
export const map = {
	loading: 'Cargando mapa…',
	loadError: 'No pudimos cargar el mapa',
	title: 'Mapa del zoológico',
	subtitle: 'Explora zonas, caminos y especies',
	inside: 'Dentro',
	outside: 'Fuera',
	yourLocation: 'Tu ubicación',
	accuracy: (meters: number) => `Precisión ±${meters}m`,
	centerOnMe: 'Centrar en mi ubicación',
	zoomIn: 'Acercar',
	zoomOut: 'Alejar',
	showRoute: (name: string) => `${name}, mostrar ruta`,
	walking: (distance: string, minutes: string) =>
		`${distance} · ${minutes} caminando`,
	routeByPaths: 'Ruta por caminos',
	species: 'Especie',
	pointOfInterest: 'Punto de interés',
	point: 'Punto',
	minimize: 'Minimizar',
	walkingLabel: 'Caminando',
	distance: 'Distancia',
	seeDestination: 'Ver destino',
	noLocationTitle: 'Sin acceso a tu ubicación',
	noLocationMessage: 'Activa la ubicación para calcular la ruta.',
	noRouteTitle: 'No podemos calcular la ruta',
	noRouteMessage:
		'Debes estar dentro del zoológico para calcular una ruta por los caminos internos.',
	pressHowTo:
		'Presiona “Cómo llegar” para calcular la ruta por los caminos del zoológico.',
	seeSpecies: 'Ver especie',
	howToGetThere: 'Cómo llegar',
}
