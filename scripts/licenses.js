// Writes assets/licenses/software.json: the open-source software inside the
// release app, with the licence texts (Acerca de → Licencias → Software).
// Run `npm run licenses` after adding, removing or upgrading a package. It
// needs the generated android/ folder and an internet connection.
//
// Only what ships counts, not the build tools: the packages in a release JS
// bundle, the autolinked native modules and the Android libraries of the
// release build.
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const root = path.join(__dirname, '..')
const output = path.join(root, 'assets/licenses/software.json')

const GITHUB = 'https://raw.githubusercontent.com'
const APACHE_TEXT = `${GITHUB}/androidx/androidx/androidx-main/LICENSE.txt`

// Android libraries whose licence asks to keep the author's notice, which
// their POM doesn't carry. Keyed by Maven group.
const ANDROID_TEXTS = {
	'com.facebook.fresco': 'facebook/fresco/main/LICENSE',
	'com.facebook.hermes': 'facebook/hermes/main/LICENSE',
	'com.facebook.yoga': 'facebook/yoga/main/LICENSE',
	'com.facebook.infer.annotation': 'facebook/infer/main/LICENSE',
	'com.facebook.device.yearclass': 'facebook/device-year-class/master/LICENSE',
	'com.parse.bolts': 'BoltsFramework/Bolts-Android/1.4.0/LICENSE',
	'com.github.bumptech.glide': 'bumptech/glide/master/LICENSE',
	'com.google.protobuf.nano': 'protocolbuffers/protobuf/v3.1.0/LICENSE',
	'org.aomedia.avif.android': 'AOMediaCodec/libavif/main/LICENSE',
	'org.brotli': 'google/brotli/master/LICENSE',
	'org.checkerframework':
		'typetools/checker-framework/master/checker-qual/LICENSE.txt',
	// With the notices of the libraries built into MapLibre Native.
	'org.maplibre.gl':
		'maplibre/maplibre-native/main/platform/android/LICENSE.md',
}

// No licence file in their repository: the standard text with the author.
const ANDROID_AUTHORS = {
	'io.github.lukmccall.pika': 'Łukasz Kosmaty',
}

// Native libraries inside ViroReact's AARs, which no package manager lists.
const VIRO_LIBRARIES = [
	{
		name: 'ViroCore',
		license: 'MIT',
		text: 'ReactVision/virocore/main/LICENSE',
	},
	{
		name: 'ARCore SDK for Android',
		license: 'Apache-2.0',
		text: 'google-ar/arcore-android-sdk/main/LICENSE',
	},
	{
		name: 'Google VR SDK for Android',
		license: 'Apache-2.0',
		text: 'googlevr/gvr-android-sdk/master/LICENSE',
	},
	{
		name: 'OpenXR Loader',
		license: 'Apache-2.0',
		text: 'KhronosGroup/OpenXR-SDK/main/LICENSE',
	},
	{
		name: 'Bullet Physics',
		license: 'Zlib',
		text: 'bulletphysics/bullet3/master/LICENSE.txt',
	},
	{
		name: 'FreeType',
		license: 'FTL',
		text: 'freetype/freetype/master/docs/FTL.TXT',
	},
]

// npm packages published without their licence file, and where it is.
const NPM_TEXTS = {
	'metro-runtime': 'facebook/metro/main/LICENSE',
	'@expo/metro-runtime': 'expo/expo/main/LICENSE',
}

const TEMPLATES = {
	MIT: (author) => `MIT License

Copyright (c) ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`,
	ISC: (author) => `ISC License

Copyright (c) ${author}

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`,
}

function run(command, args, cwd = root) {
	return execFileSync(command, args, {
		cwd,
		encoding: 'utf8',
		maxBuffer: 1 << 28,
		stdio: ['ignore', 'pipe', 'inherit'],
	})
}

const downloads = new Map()

function download(file) {
	const url = file.startsWith('https:') ? file : `${GITHUB}/${file}`
	if (!downloads.has(url)) {
		downloads.set(
			url,
			fetch(url).then((response) => {
				if (!response.ok) throw new Error(`${response.status} ${url}`)
				return response.text()
			}),
		)
	}
	return downloads.get(url)
}

// The folders of the packages in a release JS bundle, from its source map.
function bundledPackages(tmp) {
	const dir = path.join(tmp, 'bundle')
	run('npx', [
		...['expo', 'export', '-p', 'android', '--source-maps'],
		...['--no-bytecode', '--output-dir', dir],
	])
	const map = fs
		.readdirSync(dir, { recursive: true })
		.find((file) => file.endsWith('.map'))
	const { sources } = JSON.parse(fs.readFileSync(path.join(dir, map), 'utf8'))

	return sources.flatMap((source) => {
		const match = source.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)
		return match ? [path.join(root, match[0])] : []
	})
}

// Native modules are in the app even when no JS imports them.
function autolinkedPackages() {
	const autolinking = (command) =>
		JSON.parse(
			run('npx', [
				...['expo-modules-autolinking', command],
				...['-p', 'android', '--json'],
			]),
		)
	const names = [
		...autolinking('resolve').modules.map((module) => module.packageName),
		...Object.entries(autolinking('react-native-config').dependencies)
			.filter(([, dependency]) => dependency.platforms.android)
			.map(([name]) => name),
	]
	return names.map((name) => path.join(root, 'node_modules', name))
}

function repositoryOf(manifest) {
	const url = manifest.repository?.url ?? manifest.repository ?? ''
	return url.match(/([^/:]+\/[^/]+?)(?:\.git)?$/)?.[1] ?? null
}

function licenseFiles(dir) {
	return fs
		.readdirSync(dir)
		.filter((file) => /^(licen[sc]e|copying|notice)/i.test(file))
		.filter((file) => fs.statSync(path.join(dir, file)).isFile())
		.sort()
		.map((file) => fs.readFileSync(path.join(dir, file), 'utf8').trim())
		.join('\n\n')
}

async function npmLibraries(dirs) {
	const packages = new Map()
	for (const dir of dirs) {
		const manifest = JSON.parse(
			fs.readFileSync(path.join(dir, 'package.json'), 'utf8'),
		)
		if (packages.has(manifest.name)) continue
		packages.set(manifest.name, { manifest, text: licenseFiles(dir) })
	}

	// Monorepos often keep the file only in their main package.
	const byRepository = new Map()
	for (const { manifest, text } of packages.values()) {
		const repository = repositoryOf(manifest)
		if (text && repository && !byRepository.has(repository)) {
			byRepository.set(repository, text)
		}
	}

	return Promise.all(
		[...packages.values()].map(async ({ manifest, text }) => {
			const { name, license } = manifest
			const author = (manifest.author?.name ?? manifest.author ?? '')
				.replace(/\s*[<(].*$/, '')
				.trim()
			const found =
				text ||
				(NPM_TEXTS[name] && (await download(NPM_TEXTS[name]))) ||
				byRepository.get(repositoryOf(manifest)) ||
				(author && TEMPLATES[license]?.(author))
			if (typeof license !== 'string' || !found) {
				throw new Error(`No licence text for ${name}: add it to NPM_TEXTS`)
			}
			return { name, license, text: found }
		}),
	)
}

// POMs name licences freely: to SPDX names where one exists.
function androidLicense({ name, url }) {
	if (/apache/i.test(name)) return 'Apache-2.0'
	if (/\bmit\b/i.test(name)) return 'MIT'
	if (/bsd.?2|simplified/i.test(name) || /BSD-2/.test(url)) {
		return 'BSD-2-Clause'
	}
	if (/bsd/i.test(name)) return 'BSD-3-Clause'
	return name
}

async function androidLibraries(tmp) {
	const file = path.join(tmp, 'android.json')
	run(
		process.platform === 'win32' ? 'gradlew.bat' : './gradlew',
		[
			...['-q', '--no-configuration-cache'],
			...['-I', path.join(__dirname, 'android-licenses.init.gradle')],
			...[':app:listLicenses', `-PlicensesOut=${file}`],
		],
		path.join(root, 'android'),
	)

	// One entry per Maven group and licence: AndroidX alone has 150 artifacts.
	const groups = new Map()
	for (const library of JSON.parse(fs.readFileSync(file, 'utf8'))) {
		// Expo's and React Native's own come from npm.
		if (
			/^(host\.exp|expo\.modules|com\.facebook\.react$)/.test(library.group)
		) {
			continue
		}
		if (library.licenses.length === 0) {
			throw new Error(`No licence for ${library.group}:${library.name}`)
		}
		const ids = [...new Set(library.licenses.map(androidLicense))].sort()
		const license = ids.join(' AND ')
		groups.set(`${library.group} ${license}`, {
			name: library.group,
			license,
			ids,
			url: library.licenses[0].url,
		})
	}

	return Promise.all(
		[...groups.values()].map(async ({ name, license, ids, url }) => {
			const texts = []
			if (ids.includes('Apache-2.0')) texts.push(await download(APACHE_TEXT))
			if (license !== 'Apache-2.0' && ANDROID_TEXTS[name]) {
				texts.unshift(await download(ANDROID_TEXTS[name]))
			} else if (ANDROID_AUTHORS[name]) {
				texts.push(TEMPLATES[license](ANDROID_AUTHORS[name]))
			} else if (/^Android Software|^ML Kit/.test(license)) {
				// Google's terms are a web page, not a text to include.
				return { name, license, url }
			}
			if (texts.length === 0) {
				throw new Error(`No text for ${name}: add it to ANDROID_TEXTS`)
			}
			return { name, license, text: texts.join('\n\n') }
		}),
	)
}

async function main() {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zooapp-licenses-'))
	try {
		const libraries = [
			...(await npmLibraries([
				...bundledPackages(tmp),
				...autolinkedPackages(),
			])),
			...(await androidLibraries(tmp)),
			...(await Promise.all(
				VIRO_LIBRARIES.map(async (library) => ({
					...library,
					text: await download(library.text),
				})),
			)),
		].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))

		// Many libraries share the same text: each is stored once.
		const texts = []
		const entries = libraries.map(({ name, license, text, url }) => {
			if (!text) return { name, license, url }
			const clean = text.replace(/\r\n?/g, '\n').trim()
			if (!texts.includes(clean)) texts.push(clean)
			return { name, license, text: texts.indexOf(clean) }
		})

		fs.mkdirSync(path.dirname(output), { recursive: true })
		fs.writeFileSync(
			output,
			JSON.stringify({ libraries: entries, texts }, null, '\t') + '\n',
		)
		console.log(`${entries.length} libraries, ${texts.length} texts`)
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true })
	}
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
