import { expect, test } from '@jest/globals'

import {
	findLibrary,
	licenseParagraphs,
	softwareByLicense,
	splitLicenseText,
} from '@/utils/softwareLicenses'

test('every library has its licence text or a link to its terms', () => {
	const libraries = softwareByLicense().flatMap((group) => group.libraries)

	expect(libraries.length).toBeGreaterThan(0)
	const missing = libraries.filter(
		(library) => licenseParagraphs(library).length === 0 && !library.url,
	)
	expect(missing).toEqual([])
})

test('lists the libraries once per licence, the most used licence first', () => {
	const groups = softwareByLicense()
	const counts = groups.map((group) => group.libraries.length)

	expect(counts).toEqual([...counts].sort((a, b) => b - a))
	for (const { libraries } of groups) {
		const names = libraries.map((library) => library.name)
		expect(new Set(names).size).toBe(names.length)
	}
})

test('includes JS packages, fonts, Android and bundled native libraries', () => {
	expect(findLibrary('react-native', 'MIT')).toBeTruthy()
	expect(
		findLibrary('@expo-google-fonts/barlow', 'MIT AND OFL-1.1'),
	).toBeTruthy()
	expect(findLibrary('com.squareup.okhttp3', 'Apache-2.0')).toBeTruthy()
	expect(findLibrary('Bullet Physics', 'Zlib')).toBeTruthy()
})

test('joins wrapped lines but keeps paragraphs, short lines and lists', () => {
	const text = [
		'MIT License',
		'Copyright (c) Someone',
		'',
		'Permission is hereby granted, free of charge, to any person obtaining',
		'  a copy of this software, provided that the following conditions are met:',
		'  * Keep the notice.',
		'  1. Keep the list.',
		'# A notice kept as a comment, with a line as long as the others are',
		'# and its second line.',
	].join('\n')

	expect(splitLicenseText(text)).toEqual([
		'MIT License\nCopyright (c) Someone',
		'Permission is hereby granted, free of charge, to any person obtaining a copy of this software, provided that the following conditions are met:\n* Keep the notice.\n1. Keep the list.\n# A notice kept as a comment, with a line as long as the others are\n# and its second line.',
	])
})
