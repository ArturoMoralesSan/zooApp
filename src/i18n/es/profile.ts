// Perfil: personal data, progress, privacy and account deletion.
export const profile = {
	title: 'Perfil',
	loading: 'Cargando perfil…',
	loadError: 'No pudimos cargar tu perfil',
	visitor: 'Visitante',
	changePhoto: 'Cambiar foto de perfil',
	noLevel: 'Sin nivel',
	// Personal data
	personalData: 'Datos personales',
	personalDataSubtitle: 'Mantén actualizada tu información.',
	name: 'Nombre',
	namePlaceholder: 'Nombre completo',
	phone: 'Teléfono',
	phonePlaceholder: 'Número de teléfono',
	birthDate: 'Fecha de nacimiento',
	birthDatePlaceholder: 'Seleccionar fecha',
	city: 'Ciudad',
	country: 'País',
	save: 'Guardar cambios',
	// Saving
	offlineSave:
		'No guardamos los cambios. Conéctate a internet e inténtalo de nuevo.',
	nameRequired: 'El nombre es obligatorio.',
	emailRequired: 'El correo es obligatorio.',
	checkFields: 'Revisa los campos marcados.',
	savedTitle: 'Cambios guardados',
	savedMessage: 'Tu perfil se actualizó correctamente.',
	tryAgainLater: 'Inténtalo de nuevo en unos minutos.',
	saveFailed: 'No se pudieron guardar los cambios',
	consentFailed: 'No se guardó tu preferencia',
	imageUnavailable: 'No fue posible acceder a la imagen seleccionada.',
	photoUpdatedTitle: 'Foto actualizada',
	photoUpdatedMessage: 'Foto de perfil actualizada correctamente.',
	photoFailed: 'No se pudo actualizar la foto',
	photoPermission: 'Necesitamos permiso para seleccionar una foto.',
	updatePhoto: 'Actualizar foto',
	updatePhotoConfirm: '¿Quieres usar esta imagen como foto de perfil?',
	cancel: 'Cancelar',
	accept: 'Aceptar',
	pickFailed: 'No fue posible seleccionar la imagen.',
	invalidResponse: (status: number) =>
		`Respuesta inválida del servidor. Código HTTP: ${status}`,
	sessionExpired: 'La sesión ya no es válida. Inicia sesión nuevamente.',
	avatarFailed: (status: number) =>
		`No fue posible actualizar la foto. Código HTTP: ${status}`,
	// Progress
	progress: 'Tu progreso',
	progressSubtitle: 'Sigue acumulando puntos en ZooApp.',
	points: 'Puntos',
	level: 'Nivel',
	// Privacy
	privacy: 'Privacidad',
	privacySubtitle:
		'Decide para qué podemos usar tus datos. Puedes cambiarlo cuando quieras.',
	marketing: 'Novedades y promociones',
	statistics: 'Estadísticas de uso',
	privacyNotice: 'Aviso de privacidad',
	// Keep "Eliminar cuenta": the public /eliminar-cuenta page names it.
	deleteAccount: 'Eliminar cuenta',
	deleteAccountDescription: 'Borra tu cuenta y tus datos de forma permanente.',
	// Delete account
	offlineDelete:
		'No eliminamos tu cuenta. Conéctate a internet e inténtalo de nuevo.',
	removed: [
		'Tu perfil, foto y datos personales.',
		'Tus cartas de ZooDeck, duelos, puntos y recompensas.',
		'Tus sesiones abiertas en cualquier teléfono.',
	],
	passwordToConfirm: 'Escribe tu contraseña para confirmar.',
	// Accounts created with Google have no password to type.
	deleteNoPassword:
		'Creaste tu cuenta con Google, así que no necesitas contraseña. Te pediremos confirmar.',
	confirmDeleteTitle: '¿Eliminar tu cuenta?',
	tooManyTitle: 'Demasiados intentos',
	tooManyMessage: 'Espera un minuto e inténtalo de nuevo.',
	deleteFailed: 'No se pudo eliminar la cuenta',
	deleteSubtitle: 'Borra tu cuenta de ZooApp y los datos asociados a ella.',
	cannotUndoTitle: 'No se puede deshacer',
	cannotUndoMessage:
		'Tu cuenta se elimina en cuanto confirmes. No podrás recuperarla ni sus datos.',
	whatIsDeleted: 'Qué se elimina',
	whatIsKept: 'Qué se conserva',
	keptMessage:
		'Tus compras de entradas y donativos, sin tus datos personales: son registros fiscales.',
	staffTitle: 'Esta cuenta no se puede eliminar desde la app',
	deleteMine: 'Eliminar mi cuenta',
}
