import type { CachedMetadata } from "obsidian";
import { expect, test } from "vitest";
import getDependencyLinkpaths, { LinkpathResolver } from "./getDependencyLinkpaths";

const embed = (link: string) => ({ link, original: `![[${link}]]` });

const resolveTo: (extensions: Record<string, string>) => LinkpathResolver = (extensions) => (linkpath) => {
	const extension = extensions[linkpath];
	return extension ? { extension } : null;
};

test("embedded notes are dependencies", () => {
	const cache = { embeds: [embed("Parent concept")] } as CachedMetadata;

	expect(getDependencyLinkpaths(cache, resolveTo({ "Parent concept": "md" }))).toEqual(["Parent concept"]);
});

test("unresolved embeds are not dependencies", () => {
	const cache = { embeds: [embed("Missing concept")] } as CachedMetadata;

	expect(getDependencyLinkpaths(cache, resolveTo({}))).toEqual([]);
});

test("plain links are dependencies", () => {
	const cache = { links: [{ link: "Parent concept", original: "[[Parent concept]]" }] } as CachedMetadata;

	expect(getDependencyLinkpaths(cache, resolveTo({}))).toEqual(["Parent concept"]);
});

test("heading and block linktexts reach the resolver intact", () => {
	const cache = {
		links: [{ link: "Parent#Overview", original: "[[Parent#Overview]]" }],
		embeds: [embed("Parent#^block")]
	} as CachedMetadata;
	const resolveLinkpath = resolveTo({ "Parent#Overview": "md", "Parent#^block": "md" });

	expect(getDependencyLinkpaths(cache, resolveLinkpath)).toEqual(["Parent#Overview", "Parent#^block"]);
});

test("a note without cache has no dependencies", () => {
	expect(getDependencyLinkpaths(null, resolveTo({}))).toEqual([]);
});

test("embedded attachments are not dependencies", () => {
	const cache = { embeds: [embed("diagram.png")] } as CachedMetadata;

	expect(getDependencyLinkpaths(cache, resolveTo({ "diagram.png": "png" }))).toEqual([]);
});
