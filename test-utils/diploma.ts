import { http, HttpResponse } from 'msw'

import type { DiplomaStatus } from '@/types/diploma'

import { API } from './server'

// GET /diploma: earned by level (Oro), or not earned yet.
export const serveDiplomaStatus = (eligible: boolean, enabled = true) =>
	http.get(`${API}/diploma`, () =>
		HttpResponse.json({
			success: true,
			data: {
				enabled,
				eligible: enabled && eligible,
				reasons: eligible ? ['level'] : [],
				level: {
					required: 'Oro',
					current: eligible ? 'Oro' : 'Plata',
					reached: eligible,
				},
				donations: { required: 1000, total: 0, reached: false },
			} satisfies DiplomaStatus,
		}),
	)
