import { expect, jest, test } from '@jest/globals'
import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { http, HttpResponse } from 'msw'
import { Alert } from 'react-native'

import { DiplomaShippingCard } from '@/components/panel/DiplomaShippingCard'
import type { DiplomaShipping } from '@/types/diploma'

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

const profile = { address: 'Av. 20 de Noviembre 100', postal_code: '34000' }

const ready: DiplomaShipping = {
	address_complete: true,
	can_request: true,
	request: null,
}

function serveDiploma(shipping: DiplomaShipping) {
	return http.get(`${API}/diploma`, () =>
		HttpResponse.json({ success: true, data: { shipping } }),
	)
}

test('with an address, it confirms and asks for the delivery', async () => {
	const posts: string[] = []
	const onToast = jest.fn()
	server.use(
		serveDiploma(ready),
		http.post(`${API}/diploma/shipping`, () => {
			posts.push('shipping')
			return HttpResponse.json({ success: true, data: {} }, { status: 201 })
		}),
	)
	const alert = jest.spyOn(Alert, 'alert')

	await renderWithProviders(
		<DiplomaShippingCard
			shipping={ready}
			profile={profile}
			onToast={onToast}
		/>,
	)
	await fireEvent.press(screen.getByText('Recibir mi diploma en casa'))

	expect(alert.mock.calls[0][1]).toContain(
		'Av. 20 de Noviembre 100, C.P. 34000',
	)
	const buttons = alert.mock.calls[0][2] as { onPress?: () => void }[]
	buttons[1].onPress?.()

	await waitFor(() => expect(posts).toEqual(['shipping']))
	await waitFor(() =>
		expect(onToast).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'success', title: 'Solicitud recibida' }),
		),
	)
})

test('without an address, it goes to the profile', async () => {
	await renderWithProviders(
		<DiplomaShippingCard
			shipping={{ address_complete: false, can_request: false, request: null }}
			profile={null}
			onToast={jest.fn()}
		/>,
	)

	expect(
		screen.getByText('Agrega tu dirección y código postal en tu perfil'),
	).toBeTruthy()
	await fireEvent.press(screen.getByText('Recibir mi diploma en casa'))

	expect(routerSpies.push).toHaveBeenCalledWith('/profile')
})

test('a request shows its status and tracking number', async () => {
	const request = {
		id: 1,
		address: 'Av. 20 de Noviembre 100',
		postal_code: '34000',
		requested_at: '2026-12-17T10:00:00-06:00',
		shipped_at: null,
		tracking_number: null,
	}

	const { rerender } = await renderWithProviders(
		<DiplomaShippingCard
			shipping={{
				address_complete: true,
				can_request: false,
				request: { ...request, status: 'pending' },
			}}
			profile={profile}
			onToast={jest.fn()}
		/>,
	)

	expect(screen.getByText('Envío de diploma solicitado')).toBeTruthy()

	await rerender(
		<DiplomaShippingCard
			shipping={{
				address_complete: true,
				can_request: false,
				request: { ...request, status: 'shipped', tracking_number: 'ABC123' },
			}}
			profile={profile}
			onToast={jest.fn()}
		/>,
	)

	expect(screen.getByText('Diploma enviado')).toBeTruthy()
	expect(screen.getByText('Tu diploma va en camino. Guía: ABC123')).toBeTruthy()
})
