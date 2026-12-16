import { unstable_cache } from "next/cache";
import { getCategoriesList } from "@/lib/data/settings";
import {
    buildCategoryMap,
    buildFilterTabs,
    collectRoleUsage,
    collectTechnologies,
    collectTechnologyUsage,
    computePortfolioStats,
    isProjectCategory,
    isPublicationCategory,
    sortRowsByNewest,
    toCollectionItem,
} from "@/lib/projects";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
    CategoryRow,
    CollectionItem,
    FilterTab,
    PortfolioStats,
    ProjectRow,
    RoleRow,
    TechStackRow,
    UsageBreakdownItem,
} from "@/types/project";

export const PROJECTS_CACHE_TAG = "portfolio-projects";

const PROJECT_SELECT = `
  *,
  project_tech_stack(
    tech_stack(id, name, sort_order)
  ),
  project_roles(
    roles(id, name, sort_order)
  )
`;

interface RawProjectJoinRow extends Omit<ProjectRow, "tech_stack" | "roles"> {
    project_tech_stack?: Array<{
        tech_stack: Pick<TechStackRow, "id" | "name" | "sort_order"> | null;
    }>;
    project_roles?: Array<{
        roles: Pick<RoleRow, "id" | "name" | "sort_order"> | null;
    }>;
}

function sortByOrderAndName<T extends { sort_order: number; name: string }>(
    items: T[]
): T[] {
    return items.sort(
        (a, b) =>
            a.sort_order - b.sort_order ||
            a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );
}

function normalizeProjectRow(raw: RawProjectJoinRow): ProjectRow {
    const techItems = (raw.project_tech_stack ?? [])
        .map((entry) => entry.tech_stack)
        .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const roleItems = (raw.project_roles ?? [])
        .map((entry) => entry.roles)
        .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const {
        project_tech_stack: _ignoredTech,
        project_roles: _ignoredRoles,
        ...rest
    } = raw;
    void _ignoredTech;
    void _ignoredRoles;

    return {
        ...rest,
        tech_stack: sortByOrderAndName(techItems).map((item) => item.name),
        roles: sortByOrderAndName(roleItems).map((item) => item.name),
    };
}

async function fetchPublicProjects(): Promise<ProjectRow[]> {
    const supabase = createSupabasePublicClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("projects")
        .select(PROJECT_SELECT)
        .order("start_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

    if (error) {
        throw new Error(`Failed to load projects: ${error.message}`);
    }

    return ((data ?? []) as RawProjectJoinRow[]).map(normalizeProjectRow);
}

const getCachedProjects = unstable_cache(
    fetchPublicProjects,
    ["portfolio-projects"],
    {
        tags: [PROJECTS_CACHE_TAG],
        revalidate: 30,
    }
);

export interface PortfolioData {
    projects: CollectionItem[];
    publications: CollectionItem[];
    selected: CollectionItem[];
    categories: CategoryRow[];
    projectTabs: FilterTab[];
    publicationTabs: FilterTab[];
    stats: PortfolioStats;
    technologies: string[];
    technologyUsage: UsageBreakdownItem[];
    roleUsage: UsageBreakdownItem[];
}

export async function getPublicProjectBySlug(
    slug: string
): Promise<ProjectRow | null> {
    if (!slug) {
        return null;
    }

    try {
        const rows = await getCachedProjects();

        return rows.find((row) => row.slug === slug) ?? null;
    } catch (error) {
        console.error(
            error instanceof Error
                ? error.message
                : "Failed to load project."
        );

        return null;
    }
}

export async function getPortfolioData(): Promise<PortfolioData> {
    let rows: ProjectRow[] = [];
    let categories: CategoryRow[] = [];

    try {
        [rows, categories] = await Promise.all([
            getCachedProjects(),
            getCategoriesList(),
        ]);
    } catch (error) {
        console.error(
            error instanceof Error
                ? error.message
                : "Failed to load projects."
        );
    }

    const categoryMap = buildCategoryMap(categories);

    return {
        projects: rows
            .filter((row) => isProjectCategory(row.category, categoryMap))
            .map((row) => toCollectionItem(row, categoryMap)),
        publications: rows
            .filter((row) => isPublicationCategory(row.category, categoryMap))
            .map((row) => toCollectionItem(row, categoryMap)),
        selected: sortRowsByNewest(rows)
            .slice(0, 3)
            .map((row) => toCollectionItem(row, categoryMap)),
        categories,
        projectTabs: buildFilterTabs(categories, "project"),
        publicationTabs: buildFilterTabs(categories, "publication"),
        stats: computePortfolioStats(rows, categoryMap),
        technologies: collectTechnologies(rows),
        technologyUsage: collectTechnologyUsage(rows, categoryMap),
        roleUsage: collectRoleUsage(rows, categoryMap),
    };
}

export interface AdminProjectsResult {
    projects: ProjectRow[];
    error: string | null;
}

export async function getAdminProjects(): Promise<AdminProjectsResult> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return {
            projects: [],
            error: "Supabase is not configured yet. Fill in .env.local first.",
        };
    }

    const { data, error } = await supabase
        .from("projects")
        .select(PROJECT_SELECT)
        .order("start_date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

    if (error) {
        return { projects: [], error: error.message };
    }

    return {
        projects: ((data ?? []) as RawProjectJoinRow[]).map(
            normalizeProjectRow
        ),
        error: null,
    };
}

export async function getAdminProjectById(
    id: string
): Promise<ProjectRow | null> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return null;
    }

    const { data, error } = await supabase
        .from("projects")
        .select(PROJECT_SELECT)
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error("Failed to load project:", error.message);
        return null;
    }

    return data ? normalizeProjectRow(data as RawProjectJoinRow) : null;
}
