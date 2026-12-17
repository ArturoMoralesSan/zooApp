import { getSocialProviders, socialKeys } from '@/services/socialWebSignIn'

import { useQuery } from './useQuery'

// The social sign-in buttons stay hidden while this loads or fails (offline,
// or a server without the credentials).
export function useSocialProviders() {
	const { data } = useQuery(socialKeys.providers, getSocialProviders)

	return { google: data?.google === true }
}
