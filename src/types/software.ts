// assets/licenses/software.json, written by scripts/licenses.js.
export type SoftwareLibrary = {
	name: string
	// SPDX name ("MIT", "Apache-2.0 AND BSD-3-Clause") or the terms' title.
	license: string
	// Index in `texts`.
	text?: number
	// Google's terms are a web page instead of a text.
	url?: string
}

export type SoftwareLicenses = {
	libraries: SoftwareLibrary[]
	texts: string[]
}
