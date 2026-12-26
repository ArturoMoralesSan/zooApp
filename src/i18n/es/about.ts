// Acerca de, content credits and licences. The credits themselves (titles,
// attributions, asset labels) come from the server in Spanish.
export const about = {
	title: 'Acerca de ZooApp',
	version: (version: string) => `Versión ${version} · `,
	zoo: 'Zoológico Sahuatoba',
	copyright: (year: number) => `© ${year} Zoológico Sahuatoba`,
	description:
		'Recorre el zoológico, conoce a sus especies y colecciona sus tarjetas en ZooDeck.',
	team: 'Equipo',
	teamSubtitle: 'Quienes hicieron ZooApp.',
	roles: {
		lead: 'Dirección del proyecto',
		design: 'Diseño de la app',
		techLead: 'Líder técnico',
		architecture: 'Arquitectura',
		server: 'Servidor y panel',
		app: 'Desarrollo de la app',
		ar: 'RA y 360°',
		modelling: 'Modelado 3D',
		content: 'Tarjetas y especies',
		testing: 'Pruebas',
	},
	creditsAndLicenses: 'Créditos y licencias',
	contentCredits: 'Créditos del contenido',
	contentCreditsDescription:
		'Quién hizo las tarjetas y las fotos de las especies',
	licenses: 'Licencias',
	licensesDescription: 'Bajo qué licencias se usa cada obra',
	legal: 'Legal',
	privacy: 'Aviso de privacidad',
	privacyDescription: 'Qué datos usa ZooApp y cómo ejercer tus derechos',
	terms: 'Términos y condiciones',
	termsDescription: 'Las reglas para usar la app, comprar y jugar',
	// Credits
	filters: {
		all: 'Todo',
		cards: 'Tarjetas',
		species: 'Especies',
	},
	loadingCredits: 'Cargando créditos…',
	creditsError: 'No pudimos cargar los créditos',
	noCredits: 'Aún no hay créditos que mostrar',
	creditsSubtitle:
		'Quién hizo las imágenes y los modelos 3D de las tarjetas y las fotos de las especies, y con qué licencia.',
	winToSee: 'Gánala en un duelo para ver su nombre.',
	creditCount: (count: number) =>
		count === 1 ? '1 crédito' : `${count} créditos`,
	author: 'Autor',
	original: 'Obra original',
	license: 'Licencia',
	// Licences
	licensesSubtitle:
		'Las condiciones con las que ZooApp usa el trabajo de otras personas.',
	content: 'Contenido',
	software: 'Software',
	loadingLicenses: 'Cargando licencias…',
	licensesError: 'No pudimos cargar las licencias',
	noLicenses: 'Aún no hay licencias que mostrar',
	tapLicense: 'Toca una licencia para ver qué permite y qué obras la usan.',
	works: (count: number) => (count === 1 ? '1 obra' : `${count} obras`),
	tapSoftwareLicense:
		'Toca una licencia para ver las librerías de código abierto que la usan.',
	libraries: (count: number) =>
		count === 1 ? '1 librería' : `${count} librerías`,
	readLicense: 'Leer la licencia completa',
	worksWithLicense: (count: number) =>
		count === 1
			? '1 obra con esta licencia'
			: `${count} obras con esta licencia`,
	summaries: {
		publicDomain:
			'Dominio público: cualquiera puede usar la obra sin pedir permiso ni citar a su autor.',
		ccBySa:
			'Se puede usar y modificar citando al autor. Lo que se haga a partir de ella se comparte con la misma licencia.',
		ccBy: 'Se puede usar y modificar, también con fines comerciales, citando al autor.',
		ai: 'Imagen generada con inteligencia artificial, usada según los términos de la herramienta.',
		own: 'Obra hecha para ZooApp por su equipo o por encargo.',
		platform:
			'Licencia de la plataforma de origen: permite usar la obra en la app sin obligación de citar al autor.',
	},
}
