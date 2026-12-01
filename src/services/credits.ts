import type { CreditsResponse, CreditsSection } from '@/types/credits'

import { api } from './api'

export const creditsKeys = {
	list: '/v1/credits',
}

// Public: works before signing in.
export async function getCredits(): Promise<CreditsSection[]> {
	return (await api<CreditsResponse>(creditsKeys.list)).data
}
