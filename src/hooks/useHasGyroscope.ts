import * as Device from 'expo-device'
import { useEffect, useState } from 'react'
import { Platform } from 'react-native'

import { ZOODECK_NO_GYRO } from '@/utils/zoodeckDebug'

async function checkGyroscope() {
	if (ZOODECK_NO_GYRO) return false
	// Every iPhone has one, and expo-device only answers on Android.
	if (Platform.OS !== 'android') return true

	try {
		return await Device.hasPlatformFeatureAsync(
			'android.hardware.sensor.gyroscope',
		)
	} catch {
		// Unknown: Viewer360 still notices head tracking that never starts.
		return true
	}
}

// The phone doesn't change during a session: asked once.
let gyroscope: Promise<boolean> | null = null

// Whether the 360° view can follow the phone's movement; null while the
// system answers.
export function useHasGyroscope() {
	const [available, setAvailable] = useState<boolean | null>(null)

	useEffect(() => {
		let active = true

		gyroscope ??= checkGyroscope()
		void gyroscope.then((value) => {
			if (active) setAvailable(value)
		})

		return () => {
			active = false
		}
	}, [])

	return available
}
