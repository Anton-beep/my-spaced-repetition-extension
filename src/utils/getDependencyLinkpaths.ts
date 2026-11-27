import type { CachedMetadata } from "obsidian";

export type LinkpathResolver = (linkpath: string) => { extension: string } | null;

export default function getDependencyLinkpaths(
	cache: CachedMetadata | null,
	resolveLinkpath: LinkpathResolver
): string[] {
	if (!cache) {
		return [];
	}

	const links = (cache.links ?? []).map((reference) => reference.link);
	// Obsidian caches attachment embeds in the same list, but only embedded notes express a dependency
	const noteEmbeds = (cache.embeds ?? [])
		.map((reference) => reference.link)
		.filter((linkpath) => resolveLinkpath(linkpath)?.extension === "md");

	return [...links, ...noteEmbeds];
}
