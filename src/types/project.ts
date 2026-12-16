export const PROJECT_CATEGORY_IDS = [
    "web",
    "mobile",
    "iot/robotic",
    "data",
] as const;

export const PUBLICATION_CATEGORY_IDS = [
    "jurnal",
    "hki",
    "git",
    "media",
] as const;

export const CATEGORY_IDS = [
    ...PROJECT_CATEGORY_IDS,
    ...PUBLICATION_CATEGORY_IDS,
] as const;

export const EVIDENCE_TYPE_IDS = [
    "documentation",
    "certificate",
    "report",
    "other",
] as const;

export const PROJECT_NATURE_IDS = [
    "pengmas",
    "real",
    "personal",
] as const;

export type ProjectCategory = string;
export type ProjectKind = "project" | "publication";
export type ProjectNature = (typeof PROJECT_NATURE_IDS)[number];
export type EvidenceType = (typeof EVIDENCE_TYPE_IDS)[number];

export interface CategoryRow {
    id: string;
    slug: string;
    label: string;
    kind: ProjectKind;
    uses_tech_stack: boolean;
    sort_order: number;
    created_at: string;
}

export interface ProjectEvidence {
    id: string;
    label: string;
    type: EvidenceType;
    url: string;
}

export interface ProfileRow {
    id: string;
    photo_url: string | null;
    full_name: string;
    nickname: string;
    education: string;
    location: string;
    email: string;
    summary: string;
    github_url: string | null;
    linkedin_url: string | null;
    website_url: string | null;
    availability_label: string | null;
    current_semester: string | null;
    updated_at: string;
}

export interface TechStackRow {
    id: string;
    name: string;
    sort_order: number;
    created_at: string;
}

export interface RoleRow {
    id: string;
    name: string;
    sort_order: number;
    created_at: string;
}

export interface ProjectRow {
    id: string;
    profile_id: string;
    kind: ProjectKind;
    title: string;
    slug: string;
    description: string;
    readme_md: string | null;
    category: ProjectCategory;
    project_type?: ProjectNature | null;
    tech_stack: string[];
    roles: string[];
    image_url: string | null;
    demo_url: string | null;
    repo_url: string | null;
    start_date: string | null;
    end_date: string | null;
    team_contribution: string | null;
    evidence: ProjectEvidence[];
    featured: boolean;
    created_at: string;
    updated_at: string;
}

export interface ProjectDbWrite {
    profile_id?: string;
    kind?: ProjectKind;
    title: string;
    slug: string;
    description: string;
    readme_md?: string | null;
    category: ProjectCategory;
    project_type?: ProjectNature;
    image_url?: string | null;
    demo_url?: string | null;
    repo_url?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    team_contribution?: string | null;
    evidence?: ProjectEvidence[];
    featured?: boolean;
}

export type ProjectInsert = ProjectDbWrite & { profile_id: string };
export type ProjectUpdate = Partial<ProjectDbWrite>;

export interface AchievementRow {
    id: string;
    profile_id: string;
    title: string;
    description: string | null;
    certificate_url: string | null;
    members: string[];
    achieved_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface CollectionItem {
    id: string;
    title: string;
    href: string;
    deskripsi: string;
    photo: string | null;
    category: ProjectCategory;
    categoryLabel: string;
    kind: ProjectKind;
    projectType: ProjectNature;
    marker: string | null;
    techStack?: string[];
    roles?: string[];
    periodLabel?: string;
    statusLabel?: string;
    evidenceCount?: number;
}

export interface FilterTab {
    id: string;
    label: string;
}

export interface PortfolioStats {
    projects: number;
    publications: number;
    technologies: number;
    since: string;
}

export interface UsageProjectRef {
    id: string;
    title: string;
    slug: string;
    category: ProjectCategory;
    categoryLabel: string;
    imageUrl: string | null;
    periodLabel: string;
    statusLabel: string;
    techCount: number;
}

export interface UsageBreakdownItem {
    name: string;
    count: number;
    totalProjects: number;
    percentage: number;
    projects: UsageProjectRef[];
    categories: string[];
    relatedItems: string[];
}

export type TechnologyProjectRef = UsageProjectRef;
export type TechnologyUsage = UsageBreakdownItem;

export interface ProjectActionState {
    status: "idle" | "success" | "error";
    message: string;
    fieldErrors: Record<string, string[]>;
}

export type SettingsActionState = ProjectActionState;
export type AchievementActionState = ProjectActionState;

export interface UploadedImage {
    path: string;
    publicUrl: string;
}
