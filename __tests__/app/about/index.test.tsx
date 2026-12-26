import { afterEach, expect, jest, test } from '@jest/globals'
import { screen } from '@testing-library/react-native'

import AboutScreen from '@/app/about/index'
import { TEAM } from '@/utils/about'

import { renderWithProviders } from '../../../test-utils/render'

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

const savedTeam = [...TEAM]

afterEach(() => {
	TEAM.splice(0, TEAM.length, ...savedTeam)
})

test('hides the team section while there are no names', async () => {
	TEAM.length = 0
	await renderWithProviders(<AboutScreen />)

	expect(screen.getByText('Créditos y licencias')).toBeTruthy()
	expect(screen.queryByText('Equipo')).toBeNull()
})

test('shows the team section once it has names', async () => {
	TEAM.splice(0, TEAM.length, {
		name: 'Persona de Prueba',
		roles: ['app', 'ar'],
	})
	await renderWithProviders(<AboutScreen />)

	expect(screen.getByText('Equipo')).toBeTruthy()
	expect(screen.getByText('Persona de Prueba')).toBeTruthy()
	expect(screen.getByText('Desarrollo de la app · RA y 360°')).toBeTruthy()
})

test('credits every team member with their roles', async () => {
	await renderWithProviders(<AboutScreen />)

	for (const [name, roles] of [
		[
			'Zabdiel Uriel Hernández Soto',
			'Dirección del proyecto · Diseño de la app',
		],
		[
			'Ramón Arturo Morales Sánchez',
			'Líder técnico · Arquitectura · Servidor y panel',
		],
		[
			'Angel René Cárdenas Fernández',
			'Desarrollo de la app · RA y 360° · Modelado 3D',
		],
		[
			'Kimberly Sujey Reyes Sandoval',
			'Modelado 3D · Tarjetas y especies · Pruebas',
		],
	]) {
		expect(screen.getByText(name)).toBeTruthy()
		expect(screen.getByText(roles)).toBeTruthy()
	}
})
