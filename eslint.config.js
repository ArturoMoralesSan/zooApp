// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended')
const i18next = require('eslint-plugin-i18next')

const PALETTE_MESSAGE =
	'Use a palette token from src/theme/colors.js (a class like text-tinta, or colors.tinta) instead of a hardcoded color.'

module.exports = defineConfig([
	expoConfig,
	eslintPluginPrettierRecommended,
	{
		ignores: ['dist/*', 'expo-env.d.ts'],
	},
	{
		// Keep screens and components on NativeWind classes + the palette.
		files: ['src/app/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-syntax': [
				'error',
				{
					selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
					message: PALETTE_MESSAGE,
				},
				{
					selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b/]',
					message: PALETTE_MESSAGE,
				},
				{
					selector: 'Literal[value=/rgba?\\(/]',
					message: PALETTE_MESSAGE,
				},
				{
					selector:
						"CallExpression[callee.object.name='StyleSheet'][callee.property.name='create']",
					message:
						'Use NativeWind className instead of StyleSheet.create (keep inline style only for animated or prop-driven values).',
				},
			],
		},
	},
	{
		// Every user-facing text comes from src/i18n (useStrings()), so the app
		// works in each language: no literal text in JSX or in the props that
		// show text.
		files: ['src/app/**/*.tsx', 'src/components/**/*.tsx'],
		plugins: { i18next },
		rules: {
			'i18next/no-literal-string': [
				'error',
				{
					mode: 'jsx-only',
					'jsx-attributes': {
						include: [
							'title',
							'subtitle',
							'label',
							'description',
							'message',
							'placeholder',
							'prompt',
							'buttonTitle',
							'loadingMessage',
							'errorTitle',
							'showLabel',
							'hideLabel',
							'clearLabel',
							'accessibilityLabel',
							'accessibilityHint',
						],
					},
					words: {
						exclude: [
							// The plugin's defaults: numbers, punctuation, constants, emoji.
							'[0-9!-/:-@[-`{-~]+',
							'[A-Z_-]+',
							/^\p{Emoji}+$/u,
							// Separators and names, the same in every language.
							'[•·×]',
							'ZooApp',
							'ZooDeck',
							'Sahuatoba',
						],
					},
				},
			],
		},
	},
	{
		// Data fetching goes through the domain hooks, so SWR can be swapped by
		// touching only src/hooks and the provider.
		files: ['src/**/*.{ts,tsx}'],
		ignores: ['src/hooks/**', 'src/services/swr-config.tsx'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'swr',
							message:
								'Use the domain hooks in src/hooks (useSpecies, useMyTickets, ...) instead of importing swr.',
						},
					],
					patterns: [
						{
							group: ['swr/*'],
							message:
								'Use the domain hooks in src/hooks (useSpecies, useMyTickets, ...) instead of importing swr.',
						},
					],
				},
			],
		},
	},
])
