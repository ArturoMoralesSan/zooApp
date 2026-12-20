// Ticket prices, purchase and "Mis entradas".
export const tickets = {
	buyTitle: 'Comprar boletos',
	pricesTitle: 'Precios de boletos',
	buySubtitle: 'Selecciona los boletos que necesitas.',
	pricesSubtitle: 'Consulta los precios de entrada al zoológico.',
	boxOfficeTitle: 'Compra en taquilla',
	boxOfficeMessage:
		'Los boletos se compran en la taquilla del zoológico. Si al comprar muestras tu código QR del Panel, se guardan en Mis entradas.',
	loadingTypes: 'Cargando boletos…',
	typesError: 'No pudimos cargar los boletos',
	noTypesTitle: 'No hay boletos disponibles',
	noTypesMessage: 'Por el momento no hay tipos de boleto para mostrar.',
	price: 'Precio',
	stepperItem: (name: string) => `boleto de ${name}`,
	totalToPay: 'Total a pagar',
	selectedCount: (count: number) =>
		`${count} ${count === 1 ? 'boleto seleccionado' : 'boletos seleccionados'}`,
	continue: 'Continuar',
	// Mis entradas
	myTickets: 'Mis entradas',
	myTicketsSubtitle: 'Consulta tus compras y entradas.',
	ticketNumber: (id: number | string) => `Boleto #${id}`,
	loadingMine: 'Cargando tus entradas…',
	mineError: 'No pudimos cargar tus entradas',
	noActiveTitle: 'No tienes compras activas',
	noActiveMessage: 'Cuando compres una entrada aparecerá aquí.',
	noActiveBoxOfficeMessage:
		'Muestra tu código QR del Panel al comprar en taquilla y tus entradas aparecerán aquí.',
	noHistoryTitle: 'No tienes historial',
	noHistoryMessage: 'Tus compras anteriores aparecerán aquí.',
	activePurchases: 'Compras activas',
	history: 'Historial',
	activeTab: 'Activas',
	// Purchase card and its QR sheet
	purchaseDate: 'Fecha de compra',
	purchaseTitle: (orderId: number | string) => `Compra #${orderId}`,
	lineQuantity: (count: number) =>
		`${count} ${count === 1 ? 'boleto' : 'boletos'} ×`,
	total: 'Total',
	showQr: 'Ver códigos QR',
	yourEntries: 'Tus entradas',
	purchaseNumber: (orderId: number | string, folio: string) =>
		`Compra #${orderId} · ${folio}`,
	qrChip: (index: number, total: number, name: string) =>
		`Boleto ${index} de ${total} · ${name}`,
	noQr: 'Este boleto no tiene QR disponible.',
	showAtEntrance: 'Presenta este código en el acceso del zoológico.',
	// Status as the API names it
	status: {
		none: 'Sin estado',
		active: 'Activa',
		used: 'Usada',
		expired: 'Expirada',
		cancelled: 'Cancelada',
	},
	defaultType: 'Entrada',
	// Summary
	offlinePurchase:
		'No enviamos tu compra. Conéctate a internet e inténtalo de nuevo.',
	checkCard: 'Verifica los datos de tu tarjeta e intenta de nuevo.',
	summaryTitle: 'Resumen de compra',
	summarySubtitle: 'Revisa tus boletos antes de continuar.',
	loadingSummary: 'Cargando resumen…',
	summaryError: 'No pudimos cargar el resumen',
	processing: 'Procesando compra...',
	acceptAndBuy: 'Aceptar y comprar',
	paymentFailed: 'No se pudo completar el pago',
	paymentMethod: 'Método de pago',
	paymentMethodCard: 'Tarjeta de crédito o débito',
	securePurchase: 'Compra segura',
	securePurchaseMessage:
		'Al confirmar recibirás tus boletos digitales con su código QR.',
	yourTickets: 'Tus boletos',
	purchaseDetail: 'Detalle de la compra',
	noneSelected: 'No hay boletos seleccionados.',
	// Success
	successTitle: '¡Compra realizada!',
	successMessage:
		'Tu compra se realizó correctamente. Guarda tus códigos QR para ingresar al zoológico.',
	showQrAtEntrance: 'Presenta el código QR en la entrada',
	ticketIndex: (index: number) => `Boleto ${index}`,
	noTicketsInPurchase: 'No se encontraron boletos en esta compra.',
	totalPaid: 'Total pagado',
	folio: 'Folio',
	important: 'Importante',
	importantMessage:
		'Los códigos QR son tus boletos de entrada. Puedes mostrarlos directamente desde tu celular al llegar al zoológico.',
	confirmed: 'Compra confirmada',
	ticketCount: (count: number) =>
		`${count} ${count === 1 ? 'boleto' : 'boletos'}`,
	goHome: 'Ir al inicio',
	// Gate scanner (staff only)
	scanner: {
		section: 'Personal del zoológico',
		title: 'Validar boletos',
		description: 'Escanea el QR de un boleto y márcalo como usado.',
		aim: 'Apunta al código QR del boleto.',
		notAllowed: 'Tu cuenta no tiene permiso para validar boletos.',
		cameraNeeded: 'Necesitamos tu cámara para escanear los boletos.',
		offline:
			'Sin internet no podemos validar. Escanea el boleto otra vez antes de dejar pasar.',
		failed: 'No pudimos validar el boleto',
		unknownTicket: 'Código no válido',
		result: {
			valid: 'Boleto válido',
			redeemed: 'Acceso permitido',
			refused: 'Acceso denegado',
		},
		refused: {
			not_found: 'Este código no es un boleto del zoológico.',
			already_used: 'Este boleto ya fue usado.',
			not_paid: 'Este boleto no está pagado.',
			not_active: 'Este boleto está cancelado o ya no es válido.',
		},
		customer: (name: string) => `Cliente: ${name}`,
		noCustomer: 'Venta en taquilla sin cuenta',
		onlyTicket: 'Es el único boleto de la venta',
		boughtWith: (others: number, types: string) =>
			`Comprado con ${others} más. La venta: ${types}`,
		usedCount: (used: number, total: number) => `${used} de ${total} ya usados`,
		sale: (folio: string) => `Venta ${folio}`,
		usedAt: (date: string, time: string, by: string | null) =>
			`Usado: ${date} ${time}${by ? `. Validó: ${by}` : ''}`,
		confirm: 'Dar acceso y marcar como usado',
		cancel: 'Cancelar',
		next: 'Escanear otro',
	},
}
