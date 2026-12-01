import { beforeEach, expect, jest, test } from '@jest/globals'
import { fireEvent, screen } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { http, HttpResponse } from 'msw'

import DeleteAccountScreen from '@/app/profile/delete-account'

import { makeUser } from '../../../test-utils/factories'
import { renderWithProviders } from '../../../test-utils/render'
import { routerSpies } from '../../../test-utils/router'
import { API, server } from '../../../test-utils/server'
import { serveCurrentUser } from '../../../test-utils/session'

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

beforeEach(async () => {
	await SecureStore.setItemAsync('zooapp_token', 'token-de-prueba')
	server.use(serveCurrentUser(makeUser()))
})

function serveDelete(status: number, body: object) {
	server.use(
		http.delete(`${API}/account`, () => HttpResponse.json(body, { status })),
	)
}

async function confirmWith(password: string) {
	await renderWithProviders(<DeleteAccountScreen />, { auth: true })
	await fireEvent.changeText(
		screen.getByPlaceholderText('Tu contraseña'),
		password,
	)
	await fireEvent.press(screen.getByText('Eliminar mi cuenta'))
}

test('nothing is sent without a password', async () => {
	await renderWithProviders(<DeleteAccountScreen />, { auth: true })
	await fireEvent.press(screen.getByText('Eliminar mi cuenta'))

	expect(
		await screen.findByText('Escribe tu contraseña para confirmar.'),
	).toBeTruthy()
})

test('a wrong password shows the error under the field and keeps the session', async () => {
	serveDelete(422, {
		message: 'La contraseña es incorrecta.',
		errors: { password: ['La contraseña es incorrecta.'] },
	})

	await confirmWith('otra')

	expect(await screen.findByText('La contraseña es incorrecta.')).toBeTruthy()
	expect(routerSpies.replace).not.toHaveBeenCalled()
	await expect(SecureStore.getItemAsync('zooapp_token')).resolves.toBe(
		'token-de-prueba',
	)
})

test('a staff account is told it cannot be deleted here', async () => {
	serveDelete(403, {
		success: false,
		message: 'Las cuentas del personal se eliminan desde el panel.',
	})

	await confirmWith('secreto123')

	expect(
		await screen.findByText('Esta cuenta no se puede eliminar desde la app'),
	).toBeTruthy()
	expect(
		screen.getByText('Las cuentas del personal se eliminan desde el panel.'),
	).toBeTruthy()
	expect(screen.queryByText('Eliminar mi cuenta')).toBeNull()
})

test('too many attempts asks to wait', async () => {
	serveDelete(429, { message: 'Too Many Attempts.' })

	await confirmWith('secreto123')

	expect(await screen.findByText('Demasiados intentos')).toBeTruthy()
	expect(routerSpies.replace).not.toHaveBeenCalled()
})
