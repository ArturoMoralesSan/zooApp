import { File, Paths } from 'expo-file-system'
import { shareAsync } from 'expo-sharing'

import { getStrings } from '@/i18n'
import type { DiplomaStatus, DiplomaStatusResponse } from '@/types/diploma'

import { api, API_URL } from './api'
import { getToken } from './token'

export const diplomaKeys = {
	status: '/diploma',
}

export async function getDiplomaStatus(): Promise<DiplomaStatus> {
	const response = await api<DiplomaStatusResponse>(diplomaKeys.status)

	return response.data
}

// Asks the zoo to mail the printed diploma to the profile's address. Refusals
// come as ApiError with `data.reason` (DiplomaShippingRefusal).
export async function requestDiplomaShipping(): Promise<DiplomaStatus> {
	const response = await api<DiplomaStatusResponse>('/diploma/shipping', {
		method: 'POST',
	})

	return response.data
}

// The server draws the PDF on every download (name and today's date), so
// the app keeps only the last one, in the cache, until it's shared.
const diplomaFile = () => new File(Paths.cache, 'diploma-zoologico.pdf')

// Downloads the diploma and returns its local uri. Rejects on a lost
// connection and on any refusal (no longer eligible, turned off): the
// native download doesn't say which, so callers check the network first.
export async function downloadDiploma(): Promise<string> {
	const token = await getToken()
	const file = diplomaFile()

	if (file.exists) file.delete()

	await File.downloadFileAsync(`${API_URL}/diploma/download`, file, {
		headers: {
			Accept: 'application/pdf',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		idempotent: true,
	})

	return file.uri
}

// Android's share sheet: open it in a PDF viewer, save it or send it.
export function shareDiploma(uri: string) {
	return shareAsync(uri, {
		mimeType: 'application/pdf',
		UTI: 'com.adobe.pdf',
		dialogTitle: getStrings().explore.diplomaShareDialog,
	})
}
