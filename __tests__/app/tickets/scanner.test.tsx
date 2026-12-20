import { beforeEach, expect, jest, test } from '@jest/globals'
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import TicketScannerScreen from '@/app/tickets/scanner'

import { renderWithProviders } from '../../../test-utils/render'
import { API, server } from '../../../test-utils/server'

type Scan = ((event: { data: string }) => void) | undefined

const mockCamera: { onScan: Scan } = { onScan: undefined }

jest.mock(
	'expo-router',
	() =>
		jest.requireActual<typeof import('../../../test-utils/router')>(
			'../../../test-utils/router',
		).expoRouterMock,
)
jest.mock(
	'react-native-safe-area-context',
	() =>
		jest.requireActual<{ default: object }>(
			'react-native-safe-area-context/jest/mock',
		).default,
)
jest.mock('expo-camera', () => ({
	CameraView: ({ onBarcodeScanned }: { onBarcodeScanned: Scan }) => {
		mockCamera.onScan = onBarcodeScanned
		return null
	},
	useCameraPermissions: () => [{ granted: true }, jest.fn()],
}))

const ticket = {
	id: 7,
	status: 'active',
	type: { id: 2, name: 'Boleto de aviario' },
	folio: 'ZOO-20261219-00001',
	paid_at: '2026-12-19T10:00:00-06:00',
	used_at: null,
	validated_by: null,
	customer: 'Ana López',
	sale: {
		total: 5,
		used: 0,
		types: [
			{ name: 'Entrada', count: 3 },
			{ name: 'Aviario', count: 2 },
		],
	},
}

beforeEach(async () => {
	mockCamera.onScan = undefined
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
})

function serveAccess(canValidate: boolean) {
	server.use(
		http.get(`${API}/tickets/scanner`, () =>
			HttpResponse.json({
				success: true,
				data: { can_validate: canValidate },
			}),
		),
	)
}

// Answers as the server does: a ticket that was used is refused.
function serveScan() {
	const bodies: unknown[] = []
	let used = false

	server.use(
		http.post(`${API}/tickets/scan`, async ({ request }) => {
			const body = (await request.json()) as { preview: boolean }

			bodies.push(body)

			if (used) {
				return HttpResponse.json(
					{
						success: false,
						message: 'Este boleto ya fue usado.',
						data: {
							reason: 'already_used',
							ticket: {
								...ticket,
								status: 'used',
								used_at: '2026-12-19T11:00:00-06:00',
								validated_by: 'Luis',
							},
						},
					},
					{ status: 409 },
				)
			}

			used = !body.preview

			return HttpResponse.json({ success: true, data: { ticket } })
		}),
	)

	return bodies
}

async function scan(code: string) {
	await act(async () => mockCamera.onScan?.({ data: code }))
}

test('it shows the ticket and its sale, uses it on confirm and only once', async () => {
	serveAccess(true)
	const bodies = serveScan()

	await renderWithProviders(<TicketScannerScreen />)
	await waitFor(() => expect(mockCamera.onScan).toBeDefined())
	await scan('qr-1')

	expect(await screen.findByText('Boleto de aviario')).toBeTruthy()
	expect(screen.getByText('Cliente: Ana López')).toBeTruthy()
	expect(
		screen.getByText('Comprado con 4 más. La venta: 3 Entrada, 2 Aviario'),
	).toBeTruthy()
	expect(bodies).toEqual([{ qr_token: 'qr-1', preview: true }])

	await fireEvent.press(screen.getByText('Dar acceso y marcar como usado'))

	expect(await screen.findByText('Acceso permitido')).toBeTruthy()
	expect(bodies[1]).toEqual({ qr_token: 'qr-1', preview: false })

	await fireEvent.press(screen.getByText('Escanear otro'))

	// Still in view right after closing: not sent again.
	await scan('qr-1')
	expect(bodies).toHaveLength(2)

	// The same ticket shown again later.
	const now = Date.now()
	const clock = jest.spyOn(Date, 'now').mockReturnValue(now + 10_000)
	await scan('qr-1')
	clock.mockRestore()

	expect(await screen.findByText('Acceso denegado')).toBeTruthy()
	expect(screen.getByText(/Validó: Luis/)).toBeTruthy()
})

test('an account without the permission cannot scan', async () => {
	serveAccess(false)

	await renderWithProviders(<TicketScannerScreen />)

	await waitFor(() =>
		expect(
			screen.getByText('Tu cuenta no tiene permiso para validar boletos.'),
		).toBeTruthy(),
	)
	expect(mockCamera.onScan).toBeUndefined()
})
