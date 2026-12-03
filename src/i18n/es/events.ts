// Todos los eventos and the event detail.
export const events = {
	search: 'Buscar evento',
	searchPlaceholder: 'Nombre, tipo o zona',
	typeFilters: 'Tipo de evento',
	whenFilters: 'Fecha',
	allTypes: 'Todos',
	when: {
		all: 'Cualquier fecha',
		today: 'Hoy',
		week: 'Próximos 7 días',
		month: 'Este mes',
	},
	featuredOnly: 'Destacados',
	count: (count: number) => (count === 1 ? '1 evento' : `${count} eventos`),
	clearFilters: 'Limpiar filtros',
	noResultsTitle: 'Ningún evento coincide',
	noResultsMessage: 'Prueba con otro nombre, tipo o fecha.',
	range: (from: string, to: string) => `${from} – ${to}`,
	from: (time: string) => `Desde las ${time}`,
	// Detail
	loadingOne: 'Cargando evento…',
	oneError: 'No pudimos cargar el evento',
	loadFailed: 'No fue posible cargar el evento.',
	featured: 'Destacado',
	about: 'Acerca del evento',
	details: 'Datos del evento',
	date: 'Fecha',
	time: 'Horario',
	zone: 'Zona',
	capacity: 'Cupo',
	capacityValue: (count: number) =>
		count === 1 ? '1 persona' : `${count} personas`,
}
