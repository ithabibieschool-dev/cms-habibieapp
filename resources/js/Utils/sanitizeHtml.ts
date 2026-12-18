/**
 * Defense-in-depth client-side HTML sanitizer for custom template fragments.
 * Removes dangerous tags (<script>, <iframe>, <object>, <embed>, <base>),
 * inline event handlers (on*), and javascript:/vbscript:/data: URIs.
 */
export function sanitizeHtml(rawHtml: string): string {
    if (!rawHtml) return '';
    if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
        return rawHtml.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    }

    const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
    const blockedTags = ['script', 'iframe', 'object', 'embed', 'applet', 'base', 'meta', 'link'];

    blockedTags.forEach((tag) => {
        doc.querySelectorAll(tag).forEach((el) => el.remove());
    });

    doc.querySelectorAll('*').forEach((el) => {
        for (const attr of Array.from(el.attributes)) {
            const name = attr.name.toLowerCase();
            const value = attr.value.trim().toLowerCase();
            if (name.startsWith('on')) {
                el.removeAttribute(attr.name);
            } else if (
                (name === 'href' || name === 'src' || name === 'xlink:href' || name === 'formaction') &&
                (value.startsWith('javascript:') || value.startsWith('vbscript:') || value.startsWith('data:text/html'))
            ) {
                el.removeAttribute(attr.name);
            }
        }
    });

    return doc.body.innerHTML;
}

/**
 * Formats Laravel pagination link labels safely without dangerouslySetInnerHTML.
 */
export function formatPaginationLabel(label: string): string {
    return label
        .replace(/&laquo;/g, '«')
        .replace(/&raquo;/g, '»')
        .replace(/&hellip;/g, '…')
        .replace(/<[^>]*>/g, '')
        .trim();
}

