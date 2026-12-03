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
	expect(screen.getByText('Desarrollo de la app')).toBeTruthy()
	expect(
		screen.getByText('Modelos 3D, animación y realidad aumentada'),
	).toBeTruthy()
})
