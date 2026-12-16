import {
    PROJECT_CATEGORY_IDS,
    PROJECT_NATURE_IDS,
    PUBLICATION_CATEGORY_IDS,
    type CategoryRow,
    type CollectionItem,
    type EvidenceType,
    type FilterTab,
    type PortfolioStats,
    type ProjectCategory,
    type ProjectKind,
    type ProjectNature,
    type ProjectRow,
    type UsageBreakdownItem,
    type UsageProjectRef,
} from "@/types/project";

export type { CollectionItem, FilterTab } from "@/types/project";

export const TABS_PROJECT: readonly FilterTab[] = [
    { id: "all", label: "All" },
    { id: "web", label: "Web App" },
    { id: "mobile", label: "Mobile App" },
    { id: "iot/robotic", label: "IoT / Robotic" },
    { id: "data", label: "Data / ML" },
];

export const TABS_PUBLIKASI: readonly FilterTab[] = [
    { id: "all", label: "All" },
    { id: "jurnal", label: "Journal" },
    { id: "hki", label: "Intellectual Property" },
    { id: "git", label: "GitHub" },
    { id: "media", label: "Media" },
];

export const CATEGORY_LABELS: Record<string, string> = {
    web: "Web App",
    mobile: "Mobile App",
    "iot/robotic": "IoT / Robotic",
    data: "Data / ML",
    jurnal: "Journal",
    hki: "Intellectual Property",
    git: "GitHub",
    media: "Media",
};

export const EVIDENCE_TYPE_LABELS: Record<EvidenceType, string> = {
    documentation: "Documentation",
    certificate: "Certificate",
    report: "Report",
    other: "Other",
};

export const PROJECT_NATURE_LABELS: Record<ProjectNature, string> = {
    pengmas: "Community Service",
    real: "Real Project",
    personal: "Dummy / Personal",
};

const PROJECT_NATURE_PRIORITY: Record<ProjectNature, number> = {
    pengmas: 0,
    real: 1,
    personal: 2,
};

export function buildCategoryMap(
    categories: readonly CategoryRow[]
): Map<string, CategoryRow> {
    return new Map(categories.map((cat) => [cat.slug, cat]));
}

export function buildFilterTabs(
    categories: readonly CategoryRow[],
    kind: ProjectKind
): FilterTab[] {
    const matched = categories.filter((cat) => cat.kind === kind);

    if (matched.length === 0) {
        return kind === "project" ? [...TABS_PROJECT] : [...TABS_PUBLIKASI];
    }

    return [
        { id: "all", label: "All" },
        ...matched.map((cat) => ({ id: cat.slug, label: cat.label })),
    ];
}

export function getCategoryLabel(
    category: ProjectCategory,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): string {
    return (
        categoryMap?.get(category)?.label ??
        CATEGORY_LABELS[category] ??
        category
    );
}

export function getProjectNature(
    value: ProjectNature | null | undefined
): ProjectNature {
    return value && (PROJECT_NATURE_IDS as readonly string[]).includes(value)
        ? value
        : "real";
}

export function getProjectMarker(
    nature: ProjectNature | null | undefined
): string | null {
    const normalized = getProjectNature(nature);

    return normalized === "real"
        ? null
        : PROJECT_NATURE_LABELS[normalized];
}

export function sortByProjectNature<T extends { projectType: ProjectNature }>(
    items: readonly T[]
): T[] {
    return [...items].sort(
        (a, b) =>
            PROJECT_NATURE_PRIORITY[a.projectType] -
            PROJECT_NATURE_PRIORITY[b.projectType]
    );
}

export function collectTechnologies(
    rows: readonly ProjectRow[]
): string[] {
    const seen = new Map<string, string>();

    rows.forEach((row) => {
        row.tech_stack.forEach((technology) => {
            const value = technology.trim();

            if (value) {
                const key = value.toLowerCase();

                if (!seen.has(key)) {
                    seen.set(key, value);
                }
            }
        });
    });

    return [...seen.values()].sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: "base" })
    );
}

function normalizeUniqueNames(values: readonly string[]): Map<string, string> {
    const unique = new Map<string, string>();

    values.forEach((raw) => {
        const value = raw.trim();

        if (!value) {
            return;
        }

        const key = value.toLowerCase();

        if (!unique.has(key)) {
            unique.set(key, value);
        }
    });

    return unique;
}

/**
 * Shared usage aggregator for both skills (`tech_stack`) and roles (`roles`).
 */
function collectUsageBreakdown(
    eligibleRows: readonly ProjectRow[],
    getPrimaryItems: (row: ProjectRow) => readonly string[],
    getRelatedItems: (
        row: ProjectRow,
        primaryKey: string
    ) => readonly string[],
    categoryMap?: ReadonlyMap<string, CategoryRow>
): UsageBreakdownItem[] {
    const totalProjects = eligibleRows.length;

    if (totalProjects === 0) {
        return [];
    }

    const usageMap = new Map<
        string,
        {
            name: string;
            count: number;
            projects: UsageProjectRef[];
            categories: Set<string>;
            related: Map<string, { name: string; count: number }>;
        }
    >();

    eligibleRows.forEach((row) => {
        const primaryMap = normalizeUniqueNames(getPrimaryItems(row));
        const categoryLabel = getCategoryLabel(row.category, categoryMap);

        primaryMap.forEach((value, key) => {
            let entry = usageMap.get(key);

            if (!entry) {
                entry = {
                    name: value,
                    count: 0,
                    projects: [],
                    categories: new Set<string>(),
                    related: new Map<string, { name: string; count: number }>(),
                };
                usageMap.set(key, entry);
            }

            entry.count += 1;
            entry.projects.push({
                id: row.id,
                title: row.title,
                slug: row.slug,
                category: row.category,
                categoryLabel,
                imageUrl: row.image_url,
                periodLabel: formatShortPeriod(row),
                statusLabel: row.end_date ? "Completed" : "Published",
                techCount: row.tech_stack.length,
            });
            entry.categories.add(categoryLabel);

            const relatedMap = normalizeUniqueNames(getRelatedItems(row, key));

            relatedMap.forEach((relatedName, relatedKey) => {
                const existingRelated = entry.related.get(relatedKey);

                if (existingRelated) {
                    existingRelated.count += 1;
                } else {
                    entry.related.set(relatedKey, {
                        name: relatedName,
                        count: 1,
                    });
                }
            });
        });
    });

    return [...usageMap.values()]
        .map((entry) => ({
            name: entry.name,
            count: entry.count,
            totalProjects,
            percentage: Math.round((entry.count / totalProjects) * 100),
            projects: entry.projects,
            categories: [...entry.categories],
            relatedItems: [...entry.related.values()]
                .sort(
                    (a, b) =>
                        b.count - a.count ||
                        a.name.localeCompare(b.name, undefined, {
                            sensitivity: "base",
                        })
                )
                .map((item) => item.name),
        }))
        .sort(
            (a, b) =>
                b.count - a.count ||
                a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );
}

export function collectTechnologyUsage(
    rows: readonly ProjectRow[],
    categoryMap?: ReadonlyMap<string, CategoryRow>
): UsageBreakdownItem[] {
    const eligibleRows = rows.filter(
        (row) =>
            isProjectCategory(row.category, categoryMap) ||
            row.tech_stack.length > 0
    );

    return collectUsageBreakdown(
        eligibleRows,
        (row) => row.tech_stack,
        (row, primaryKey) =>
            row.tech_stack.filter(
                (item) => item.trim().toLowerCase() !== primaryKey
            ),
        categoryMap
    );
}

export function collectRoleUsage(
    rows: readonly ProjectRow[],
    categoryMap?: ReadonlyMap<string, CategoryRow>
): UsageBreakdownItem[] {
    const eligibleRows = rows.filter((row) => row.roles.length > 0);

    return collectUsageBreakdown(
        eligibleRows,
        (row) => row.roles,
        (row) => row.tech_stack,
        categoryMap
    );
}

export function isProjectCategory(
    category: ProjectCategory,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): boolean {
    const found = categoryMap?.get(category);
    if (found) {
        return found.kind === "project";
    }
    return (PROJECT_CATEGORY_IDS as readonly string[]).includes(category);
}

export function isPublicationCategory(
    category: ProjectCategory,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): boolean {
    const found = categoryMap?.get(category);
    if (found) {
        return found.kind === "publication";
    }
    return (PUBLICATION_CATEGORY_IDS as readonly string[]).includes(category);
}

export function getProjectKind(
    category: ProjectCategory,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): ProjectKind {
    return isPublicationCategory(category, categoryMap)
        ? "publication"
        : "project";
}

const NO_TECH_STACK_CATEGORY_IDS = ["jurnal", "hki", "media"] as const;

export function usesTechStack(
    category: ProjectCategory,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): boolean {
    const found = categoryMap?.get(category);
    if (found) {
        return found.uses_tech_stack;
    }
    return !(NO_TECH_STACK_CATEGORY_IDS as readonly string[]).includes(
        category
    );
}

export function slugify(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 140);
}

export function getProjectPath(slug: string): string {
    return `/project/${slug}`;
}

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

function formatShortPeriod(row: ProjectRow): string {
    if (row.start_date) {
        const d = new Date(`${row.start_date}T00:00:00`);
        if (!Number.isNaN(d.getTime())) {
            return shortDateFormatter.format(d);
        }
    }
    const created = new Date(row.created_at);
    return Number.isNaN(created.getTime())
        ? String(new Date().getFullYear())
        : String(created.getFullYear());
}

export function toCollectionItem(
    row: ProjectRow,
    categoryMap?: ReadonlyMap<string, CategoryRow>
): CollectionItem {
    const projectType = getProjectNature(row.project_type);

    return {
        id: row.id,
        title: row.title,
        href: getProjectPath(row.slug),
        deskripsi: row.description,
        photo: row.image_url,
        category: row.category,
        categoryLabel: getCategoryLabel(row.category, categoryMap),
        kind: getProjectKind(row.category, categoryMap),
        projectType,
        marker: getProjectMarker(projectType),
        techStack: row.tech_stack ?? [],
        roles: row.roles ?? [],
        periodLabel: formatShortPeriod(row),
        statusLabel: row.end_date ? "Completed" : "Published",
        evidenceCount: (row.evidence ?? []).length,
    };
}

function getProjectTimestamp(row: ProjectRow): number {
    const value = row.start_date
        ? `${row.start_date}T00:00:00`
        : row.created_at;
    const timestamp = new Date(value).getTime();

    return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortRowsByNewest(
    rows: readonly ProjectRow[]
): ProjectRow[] {
    return [...rows].sort(
        (a, b) => getProjectTimestamp(b) - getProjectTimestamp(a)
    );
}

export function computePortfolioStats(
    rows: readonly ProjectRow[],
    categoryMap?: ReadonlyMap<string, CategoryRow>
): PortfolioStats {
    const technologies = new Set<string>();

    rows.forEach((row) => {
        row.tech_stack.forEach((technology) => {
            const value = technology.trim();

            if (value) {
                technologies.add(value);
            }
        });
    });

    const years = rows
        .map((row) => new Date(row.created_at).getTime())
        .filter((ms) => Number.isFinite(ms))
        .map((ms) => new Date(ms).getFullYear());

    return {
        projects: rows.filter((row) =>
            isProjectCategory(row.category, categoryMap)
        ).length,
        publications: rows.filter((row) =>
            isPublicationCategory(row.category, categoryMap)
        ).length,
        technologies: technologies.size,
        since: String(
            years.length > 0 ? Math.min(...years) : new Date().getFullYear()
        ),
    };
}
