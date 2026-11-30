import { beforeEach, expect, jest, test } from '@jest/globals'
import * as WebBrowser from 'expo-web-browser'
import { Linking } from 'react-native'

import { openLegalPage } from '@/services/legal'
import { subscribeOffline } from '@/services/offline-notice'

import { __setNetState, OFFLINE } from '../../jest/mocks/netinfo'

jest.mock('expo-web-browser', () => ({
	openBrowserAsync: jest.fn(async () => ({ type: 'dismiss' })),
}))

const openBrowser = jest.mocked(WebBrowser.openBrowserAsync)

beforeEach(() => {
	openBrowser.mockClear()
})

test('opens the privacy notice in the in-app browser', async () => {
	await openLegalPage('privacy')

	expect(openBrowser).toHaveBeenCalledWith(
		'https://landing.zooappdurango.digital/privacidad.html',
		expect.objectContaining({ createTask: false }),
	)
})

test('falls back to the system when no browser supports Custom Tabs', async () => {
	openBrowser.mockRejectedValueOnce(new Error('No matching browser'))
	const openURL = jest
		.spyOn(Linking, 'openURL')
		.mockResolvedValueOnce(undefined)

	await openLegalPage('terms')

	expect(openURL).toHaveBeenCalledWith(
		'https://landing.zooappdurango.digital/terminos.html',
	)
})

test('offline, it shows the offline notice instead of a blank page', async () => {
	__setNetState(OFFLINE)
	const messages: (string | undefined)[] = []
	const unsubscribe = subscribeOffline((message) => messages.push(message))

	await openLegalPage('terms')

	unsubscribe()
	expect(openBrowser).not.toHaveBeenCalled()
	expect(messages).toEqual([
		'Conéctate a internet para consultar los términos y condiciones.',
	])
})
