// Read at import time: api.ts throws without it.
process.env.EXPO_PUBLIC_API_URL = 'http://api.test'
// Read at import time by services/googleSignIn: with them, "Continuar con
// Google" shows as in a configured build (jest-expo runs as iOS, which also
// needs the iOS client).
process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID =
	'web-client.apps.googleusercontent.com'
process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID =
	'ios-client.apps.googleusercontent.com'
