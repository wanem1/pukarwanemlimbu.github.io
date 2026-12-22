export function projectSlug(title: string): string {
  return title
    .replace(/[\u2013\u2014\u201c\u201d\ufffd]+/g, '-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function caseStudyUrl(title: string): string {
  return `/archive/${projectSlug(title)}/`
}
