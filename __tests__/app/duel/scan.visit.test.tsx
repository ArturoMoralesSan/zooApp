import { afterEach, expect, jest, test } from '@jest/globals'
import { screen, waitFor } from '@testing-library/react-native'
import * as Location from 'expo-location'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import ScanScreen from '@/app/duel/scan'
import { DuelProvider } from '@/contexts/DuelContext'

import { permission } from '../../../test-utils/location'
import { renderWithProviders } from '../../../test-utils/render'
import { API, server } from '../../../test-utils/server'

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
jest.mock(
	'expo-location',
	() =>
		jest.requireActual<typeof import('../../../test-utils/location')>(
			'../../../test-utils/location',
		).expoLocationMock,
)
jest.mock('expo-camera', () => ({
	CameraView: () => null,
	useCameraPermissions: () => [{ granted: true }, jest.fn()],
}))

const requestPermission = jest.mocked(
	Location.requestForegroundPermissionsAsync,
)

afterEach(() => {
	requestPermission.mockClear()
})

// The visit as the server sends it: outside the zoo once it has a location.
function serveVisit(enforced: boolean) {
	const searches: string[] = []

	server.use(
		http.get(`${API}/map/species`, ({ request }) => {
			const { search } = new URL(request.url)

			searches.push(search)

			return HttpResponse.json({
				success: true,
				data: {
					visit: {
						enforced,
						ticket: false,
						inside_zoo: search ? false : null,
						can_duel: !enforced,
						reason: search ? 'outside_zoo' : 'location_required',
					},
					zones: [],
				},
			})
		}),
	)

	return searches
}

async function renderScan() {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	await renderWithProviders(
		<DuelProvider>
			<ScanScreen />
		</DuelProvider>,
	)
}

test('with the visit checks off it never asks for location or blocks', async () => {
	const searches = serveVisit(false)

	await renderScan()
	await waitFor(() => expect(searches).toEqual(['']))
	// Time for a wrong request or notice to show up.
	await new Promise((resolve) => setTimeout(resolve, 50))

	expect(requestPermission).not.toHaveBeenCalled()
	expect(searches).toEqual([''])
	expect(screen.queryByText('Reintentar ubicación')).toBeNull()
})

test('with the visit checks on it asks on arrival and blocks outside the zoo', async () => {
	requestPermission.mockResolvedValueOnce(permission(true))
	const searches = serveVisit(true)

	await renderScan()

	expect(await screen.findByText('Reintentar ubicación')).toBeTruthy()
	expect(requestPermission).toHaveBeenCalledTimes(1)
	expect(searches).toEqual(['', '?latitude=24.07&longitude=-104.58&accuracy=8'])
})
