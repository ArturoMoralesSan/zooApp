import type { SoftwareLibrary, SoftwareLicenses } from '@/types/software'

// Required when asked for, not imported: the texts weigh 700 KB and only
// these screens read them.
function load() {
	return require('../../assets/licenses/software.json') as SoftwareLicenses
}

export type SoftwareGroup = {
	license: string
	libraries: SoftwareLibrary[]
}

// The libraries by licence, the most used licence first.
export function softwareByLicense(): SoftwareGroup[] {
	const groups = new Map<string, SoftwareLibrary[]>()
	for (const library of load().libraries) {
		const group = groups.get(library.license)
		if (group) group.push(library)
		else groups.set(library.license, [library])
	}
	return [...groups]
		.map(([license, libraries]) => ({ license, libraries }))
		.sort((a, b) => b.libraries.length - a.libraries.length)
}

// A library can appear under two licences (parts of androidx.camera).
export function findLibrary(name: string, license: string) {
	return load().libraries.find(
		(library) => library.name === name && library.license === license,
	)
}

// The licence text in paragraphs, so a long one renders as a list.
export function licenseParagraphs(library: SoftwareLibrary): string[] {
	if (library.text === undefined) return []
	return splitLicenseText(load().texts[library.text])
}

// Licences come wrapped at about 80 columns, which a phone would wrap again:
// full lines are joined, except before a list item or a comment mark.
export function splitLicenseText(text: string): string[] {
	return text
		.split(/\n[ \t]*\n/)
		.map((paragraph) =>
			paragraph
				.replace(
					/([^\n]{55})[ \t]*\n[ \t]*(?=\S)(?![*#\-•=/]|\(?\w{1,2}[.)] )/g,
					'$1 ',
				)
				.replace(/^[ \t]+/gm, '')
				.trim(),
		)
		.filter((paragraph) => paragraph !== '')
}
