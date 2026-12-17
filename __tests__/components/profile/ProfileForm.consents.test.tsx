import { beforeEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import { ProfileForm } from '@/components/profile/ProfileForm'
import type { User, UserConsents } from '@/types/user'

import { makeUser } from '../../../test-utils/factories'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'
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
jest.mock('react-native-keyboard-controller', () =>
	jest.requireActual('react-native-keyboard-controller/jest'),
)

const consents: UserConsents = {
	age_confirmed_at: '2026-11-30T10:00:00Z',
	marketing_consent: false,
	marketing_consent_at: null,
	statistics_consent: true,
	statistics_consent_at: '2026-11-30T10:00:00Z',
	privacy_version: '2026-11-29',
	terms_version: '2026-11-29',
	legal_accepted_at: '2026-11-30T10:00:00Z',
}

const user = makeUser({
	profile: {
		phone: '6181234567',
		birth_date: '1990-05-03',
		city: 'Durango',
		country: 'México',
		address: 'Av. 20 de Noviembre 100',
		postal_code: '34000',
	},
	consents,
})

const marketingSwitch = () =>
	screen.getByRole('switch', { name: 'Novedades y promociones' })

beforeEach(async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
})

test('the switches start from the saved consents', async () => {
	await renderWithProviders(<ProfileForm initialUser={user} />)

	expect(marketingSwitch().props.accessibilityState).toMatchObject({
		checked: false,
	})
	expect(
		screen.getByRole('switch', { name: 'Estadísticas de uso' }).props
			.accessibilityState,
	).toMatchObject({ checked: true })
})

// PUT /profile clears the fields it doesn't get, and an unsaved edit in
// the form must not be saved by a switch.
test('a switch saves the consent with the saved profile, not the form edits', async () => {
	const bodies: unknown[] = []

	server.use(
		http.put(`${API}/profile`, async ({ request }) => {
			bodies.push(await request.json())

			const updated: User = {
				...user,
				consents: { ...consents, marketing_consent: true },
			}

			return HttpResponse.json({ success: true, message: '', user: updated })
		}),
	)

	await renderWithProviders(<ProfileForm initialUser={user} />)
	await fireEvent.changeText(
		screen.getByPlaceholderText('Nombre completo'),
		'Sin guardar',
	)
	await fireEvent.press(marketingSwitch())

	await waitFor(() => expect(bodies).toHaveLength(1))
	expect(bodies[0]).toEqual({
		name: 'Ana Pérez',
		email: 'ana@example.com',
		phone: '6181234567',
		birth_date: '1990-05-03',
		city: 'Durango',
		country: 'México',
		address: 'Av. 20 de Noviembre 100',
		postal_code: '34000',
		marketing_consent: true,
	})
	await waitFor(() =>
		expect(marketingSwitch().props.accessibilityState).toMatchObject({
			checked: true,
			disabled: false,
		}),
	)
	expect(screen.getByDisplayValue('Sin guardar')).toBeTruthy()
})

test('a failed save turns the switch back', async () => {
	server.use(
		http.put(`${API}/profile`, () =>
			HttpResponse.json({ message: 'Error interno' }, { status: 500 }),
		),
	)

	await renderWithProviders(<ProfileForm initialUser={user} />)
	await fireEvent.press(marketingSwitch())

	expect(await screen.findByText('No se guardó tu preferencia')).toBeTruthy()
	expect(marketingSwitch().props.accessibilityState).toMatchObject({
		checked: false,
	})
})

test('Eliminar cuenta opens its own screen', async () => {
	await renderWithProviders(<ProfileForm initialUser={user} />)
	await fireEvent.press(screen.getByText('Eliminar cuenta'))

	expect(routerSpies.push).toHaveBeenCalledWith('/profile/delete-account')
})
