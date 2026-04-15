export function prepareTags(tagsText: string): string[] {
    if (tagsText.length === 0) {
        return [];
    }
    let tags: string[] = Array.from(new Set(tagsText.trim().split(/\s+/)));

    tags = tags.map(tag => {
        return tag
            .replace(/^-+|-+$/g, '')
            .replace(/-{3,}/g, '--');
    });

    const normalizedTags: Set<string> = new Set;
    const normalizedSubTags: Set<string> = new Set;

    tags.forEach((tag) => {
        const [root, ...subs] = tag.split('--')
        normalizedTags.add(root);
        subs.forEach((sub) => {
            normalizedSubTags.add(root + '--' + sub);
        })
    })

    return [...normalizedTags, ...normalizedSubTags]
}