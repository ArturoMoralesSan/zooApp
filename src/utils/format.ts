import type { Strings } from '@/i18n'

// Text formatters take the current Strings (useStrings() in components,
// getStrings() elsewhere) so they follow the app's language.

const currencyFormatters = new Map<string, Intl.NumberFormat>()

// Accepts the API's numeric strings too; anything non-numeric prints $0.00.
export function formatCurrency(
	s: Strings,
	value: number | string | null | undefined,
): string {
	const amount = Number(value ?? 0)
	let formatter = currencyFormatters.get(s.locale)

	if (!formatter) {
		formatter = new Intl.NumberFormat(s.locale, {
			style: 'currency',
			currency: 'MXN',
			minimumFractionDigits: 2,
		})
		currencyFormatters.set(s.locale, formatter)
	}

	return formatter.format(Number.isFinite(amount) ? amount : 0)
}

// "1,250" for points and counts.
export function formatNumber(s: Strings, value: number): string {
	return value.toLocaleString(s.locale)
}

type DateFormatOptions = {
	fallback?: string
	format?: Intl.DateTimeFormatOptions
}

function parseDate(date?: string | null): Date | null {
	if (!date) return null

	const parsedDate = new Date(date)

	return Number.isNaN(parsedDate.getTime()) ? null : parsedDate
}

// "05 de marzo de 2026" by default.
export function formatDate(
	s: Strings,
	date?: string | null,
	{
		fallback = s.common.dateUnavailable,
		format = { day: '2-digit', month: 'long', year: 'numeric' },
	}: DateFormatOptions = {},
): string {
	return parseDate(date)?.toLocaleDateString(s.locale, format) ?? fallback
}

// "09:30 a.m." by default.
export function formatTime(
	s: Strings,
	date?: string | null,
	{
		fallback = '',
		format = { hour: '2-digit', minute: '2-digit' },
	}: DateFormatOptions = {},
): string {
	return parseDate(date)?.toLocaleTimeString(s.locale, format) ?? fallback
}

// Event cards: "5 de marzo", no year.
export function formatEventDate(s: Strings, date: string): string {
	return formatDate(s, date, {
		fallback: '',
		format: { day: 'numeric', month: 'long' },
	})
}

// Event cards: "9:30 a.m.", no leading zero.
export function formatEventTime(s: Strings, date: string): string {
	return formatTime(s, date, { format: { hour: 'numeric', minute: '2-digit' } })
}

// File sizes for the offline pack and storage: "820 KB", "4.3 MB", "11.5 GB".
export function formatBytes(bytes: number): string {
	if (bytes <= 0) return '0 KB'

	if (bytes < 1024 * 1024) {
		return `${Math.max(1, Math.round(bytes / 1024))} KB`
	}

	if (bytes < 1024 * 1024 * 1024) {
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
	}

	return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}
