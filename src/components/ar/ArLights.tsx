import { ViroAmbientLight, ViroDirectionalLight } from '@reactvision/react-viro'

import {
	SHADOW_CAMERA_DISTANCE,
	SHADOW_MAP_SIZE,
	shadowBox,
	shadowCameraFrom,
} from '@/utils/shadow'
import type { Vec3 } from '@/utils/view360'

type ArLightsProps = {
	// "Luz natural": sun and sky. Off, the flat white light AR had before;
	// the sun stays, without light, only to cast the shadow.
	daylight: boolean
	// Where the light travels (utils/shadow lightFromCamera).
	direction: Vec3
	// The live shadow. It's on from the start, before there's an animal: its
	// map and shaders are then set up while the camera opens, not in a frozen
	// frame as the animal appears.
	liveShadow: boolean
	// Where the animal's base is (in the air if it flies) and its size; null
	// until it's placed.
	animal: { target: Vec3; size: number } | null
}

// Before the animal is placed the light comes from straight ahead, mostly
// from above.
export const DEFAULT_LIGHT_DIRECTION: Vec3 = [0, -0.866, -0.5]

// Where the shadow camera waits until the animal is placed: far below the
// floor, so nothing casts (not even the animal while it floats).
const PARKED = { target: [0, -1000, 0] as Vec3, size: 1 }

// Fixed daylight for the AR placement view, made for duels outdoors at the
// zoo: the 360° view's sky and sun colours, a sun a little stronger than
// indoors would need and a clear shadow.
// ARCore's room estimate isn't usable: Viro runs it in ENVIRONMENTAL_HDR
// mode, and onAmbientLightUpdate only reports the ambient-intensity mode's
// values (always 0 here). The animal casts through the default bitmasks
// (1 on the light, the model and the shadow receiver).
export function ArLights({
	daylight,
	direction,
	liveShadow,
	animal,
}: ArLightsProps) {
	const { target, size } = animal ?? PARKED

	return (
		<>
			<ViroAmbientLight
				// eslint-disable-next-line no-restricted-syntax -- AR light color
				color={daylight ? '#c5e3ff' : '#fff'}
				intensity={daylight ? 330 : 250}
			/>
			<ViroDirectionalLight
				// eslint-disable-next-line no-restricted-syntax -- AR light color
				color='#fff2cc'
				direction={direction}
				intensity={daylight ? 750 : 0}
				castsShadow={liveShadow}
				shadowOpacity={0.6}
				shadowMapSize={SHADOW_MAP_SIZE}
				shadowOrthographicPosition={shadowCameraFrom(target, direction)}
				shadowOrthographicSize={shadowBox(size)}
				shadowNearZ={1}
				shadowFarZ={SHADOW_CAMERA_DISTANCE * 2}
			/>
		</>
	)
}
