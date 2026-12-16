import { unstable_cache } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
    CategoryRow,
    ProfileRow,
    RoleRow,
    TechStackRow,
} from "@/types/project";

export const SETTINGS_CACHE_TAG = "portfolio-settings";
export const TECH_STACK_CACHE_TAG = "portfolio-tech-stack";
export const ROLES_CACHE_TAG = "portfolio-roles";
export const CATEGORIES_CACHE_TAG = "portfolio-categories";

const emptyProfile: ProfileRow = {
    id: "",
    photo_url: null,
    full_name: "",
    nickname: "",
    education: "",
    location: "",
    email: "",
    summary: "",
    github_url: null,
    linkedin_url: null,
    website_url: null,
    availability_label: null,
    current_semester: null,
    updated_at: "",
};

function normalizeProfile(profile: ProfileRow | null): ProfileRow {
    if (!profile) {
        return emptyProfile;
    }

    return {
        id: profile.id ?? "",
        photo_url: profile.photo_url ?? null,
        full_name: profile.full_name ?? "",
        nickname: profile.nickname ?? "",
        education: profile.education ?? "",
        location: profile.location ?? "",
        email: profile.email ?? "",
        summary: profile.summary ?? "",
        github_url: profile.github_url ?? null,
        linkedin_url: profile.linkedin_url ?? null,
        website_url: profile.website_url ?? null,
        availability_label: profile.availability_label ?? null,
        current_semester: profile.current_semester ?? null,
        updated_at: profile.updated_at ?? "",
    };
}

async function fetchProfile(): Promise<ProfileRow | null> {
    const supabase = createSupabasePublicClient();

    if (!supabase) {
        return null;
    }

    const { data, error } = await supabase
        .from("profile")
        .select("*")
        .limit(1)
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to load profile: ${error.message}`);
    }

    return normalizeProfile(data as ProfileRow | null);
}

const getCachedProfile = unstable_cache(fetchProfile, ["portfolio-profile"], {
    tags: [SETTINGS_CACHE_TAG],
    revalidate: 30,
});

export async function getSiteSettings(): Promise<ProfileRow> {
    try {
        return (await getCachedProfile()) ?? emptyProfile;
    } catch {
        return emptyProfile;
    }
}

export const getProfile = getSiteSettings;

async function fetchTechStack(): Promise<TechStackRow[]> {
    const supabase = createSupabasePublicClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("tech_stack")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

    if (error) {
        throw new Error(`Failed to load tech stack: ${error.message}`);
    }

    return (data ?? []) as TechStackRow[];
}

const getCachedTechStack = unstable_cache(
    fetchTechStack,
    ["portfolio-tech-stack"],
    {
        tags: [TECH_STACK_CACHE_TAG],
        revalidate: 30,
    }
);

export async function getTechStackList(): Promise<TechStackRow[]> {
    try {
        return await getCachedTechStack();
    } catch {
        return [];
    }
}

async function fetchRoles(): Promise<RoleRow[]> {
    const supabase = createSupabasePublicClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("roles")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

    if (error) {
        throw new Error(`Failed to load roles: ${error.message}`);
    }

    return (data ?? []) as RoleRow[];
}

const getCachedRoles = unstable_cache(fetchRoles, ["portfolio-roles"], {
    tags: [ROLES_CACHE_TAG],
    revalidate: 30,
});

export async function getRolesList(): Promise<RoleRow[]> {
    try {
        return await getCachedRoles();
    } catch {
        return [];
    }
}

async function fetchCategories(): Promise<CategoryRow[]> {
    const supabase = createSupabasePublicClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("label", { ascending: true });

    if (error) {
        throw new Error(`Failed to load categories: ${error.message}`);
    }

    return (data ?? []) as CategoryRow[];
}

const getCachedCategories = unstable_cache(
    fetchCategories,
    ["portfolio-categories"],
    {
        tags: [CATEGORIES_CACHE_TAG],
        revalidate: 30,
    }
);

export async function getCategoriesList(): Promise<CategoryRow[]> {
    try {
        return await getCachedCategories();
    } catch {
        return [];
    }
}

export interface AdminSiteSettingsResult {
    settings: ProfileRow;
    error: string | null;
}

export async function getAdminSiteSettings(): Promise<AdminSiteSettingsResult> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return {
            settings: emptyProfile,
            error: "Supabase is not configured yet. Fill in .env.local first.",
        };
    }

    const { data, error } = await supabase
        .from("profile")
        .select("*")
        .limit(1)
        .maybeSingle();

    if (error) {
        return { settings: emptyProfile, error: error.message };
    }

    return {
        settings: normalizeProfile(data as ProfileRow | null),
        error: null,
    };
}

export async function getAdminTechStackList(): Promise<TechStackRow[]> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("tech_stack")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

    return error ? [] : ((data ?? []) as TechStackRow[]);
}

export async function getAdminRolesList(): Promise<RoleRow[]> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("roles")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

    return error ? [] : ((data ?? []) as RoleRow[]);
}

export async function getAdminCategoriesList(): Promise<CategoryRow[]> {
    const supabase = await createSupabaseServerClient();

    if (!supabase) {
        return [];
    }

    const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("label", { ascending: true });

    return error ? [] : ((data ?? []) as CategoryRow[]);
}
