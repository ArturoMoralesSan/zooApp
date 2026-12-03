import type {
	Credit,
	CreditAsset,
	CreditLicense,
	CreditsSection,
	SpeciesCreditImage,
} from '@/types/credits'
import type { Strings } from '@/i18n'

export type CreditGroup = {
	key: string
	asset: CreditAsset
	// What the credits are of: the asset ("Ilustración") or, for a species,
	// the photo ("Galería").
	label: string
	image: SpeciesCreditImage | null
	credits: Credit[]
}

function imageOf(credit: Credit): SpeciesCreditImage | null {
	return 'image' in credit ? (credit.image as SpeciesCreditImage) : null
}

// What a credit is of, for lists that mix cards and species.
export function creditLabel(credit: Credit): string {
	return imageOf(credit)?.type_label ?? credit.asset_label
}

// A section's credits by asset (cards) or by photo (species), in the
// server's order: origin first, then "Basado en" and "Incluye".
export function groupCredits(credits: Credit[]): CreditGroup[] {
	const groups: CreditGroup[] = []

	for (const credit of credits) {
		const image = imageOf(credit)
		const key = image ? `image-${image.id}` : credit.asset
		const last = groups.at(-1)

		if (last?.key === key) {
			last.credits.push(credit)
		} else {
			groups.push({
				key,
				asset: credit.asset,
				label: creditLabel(credit),
				image,
				credits: [credit],
			})
		}
	}

	return groups
}

export type LicenseUse = { credit: Credit; owner: string }

export type LicenseGroup = {
	key: string
	license: CreditLicense
	uses: LicenseUse[]
}

// Every licence in use and the works under it, most used first. `owner`
// names the card or species, so the caller can hide cards not won yet.
export function groupByLicense(
	sections: CreditsSection[],
	owner: (section: CreditsSection) => string,
): LicenseGroup[] {
	const groups = new Map<string, LicenseGroup>()

	for (const section of sections) {
		for (const credit of section.credits) {
			// The same licence can come with different names (Meshy's free plan
			// is CC BY 4.0): its official text is what identifies it.
			const key =
				credit.license.url ??
				`${credit.license.short_name}|${credit.license.name}`
			const group = groups.get(key) ?? {
				key,
				license: credit.license,
				uses: [],
			}

			// The plainest name stands for the group.
			if (credit.license.name.length < group.license.name.length) {
				group.license = credit.license
			}

			group.uses.push({ credit, owner: owner(section) })
			groups.set(key, group)
		}
	}

	return [...groups.values()].sort(
		(a, b) =>
			b.uses.length - a.uses.length ||
			a.license.short_name.localeCompare(b.license.short_name),
	)
}

// What a licence allows, in plain words. Only a summary: the official text
// is the licence's URL.
export function licenseSummary(s: Strings, license: CreditLicense): string {
	const name = license.short_name

	if (name.startsWith('CC0') || /dominio público/i.test(license.name)) {
		return s.about.summaries.publicDomain
	}
	if (name.startsWith('CC BY-SA')) {
		return s.about.summaries.ccBySa
	}
	if (name.startsWith('CC BY')) {
		return s.about.summaries.ccBy
	}
	if (name.startsWith('IA')) {
		return s.about.summaries.ai
	}
	if (/propia|encargo/i.test(license.name)) {
		return s.about.summaries.own
	}

	return s.about.summaries.platform
}
