"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
    STORAGE_BUCKET,
    actionErrorMessage,
    fieldErrorsFromZod,
    getFormFile,
    getOrCreateProfileId,
    removeStorageFile,
} from "@/lib/admin-helpers";
import { requireAdminAction } from "@/lib/auth";
import { PROJECTS_CACHE_TAG } from "@/lib/data/projects";
import { ROLES_CACHE_TAG, TECH_STACK_CACHE_TAG } from "@/lib/data/settings";
import { getProjectKind, slugify } from "@/lib/projects";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
    EVIDENCE_TYPE_IDS,
    PROJECT_NATURE_IDS,
    type ProjectActionState,
    type ProjectEvidence,
    type ProjectInsert,
    type ProjectKind,
    type ProjectNature,
    type ProjectRow,
    type ProjectUpdate,
    type UploadedImage,
} from "@/types/project";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
    "image/png",
    "image/jpeg",
    "image/webp",
] as const;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateOnly(value: string): boolean {
    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

const startDateSchema = z
    .string()
    .trim()
    .optional()
    .transform((value) => value ?? "")
    .refine((value) => value.length > 0, "Start date is required.")
    .refine(
        (value) => DATE_ONLY_PATTERN.test(value) && isValidDateOnly(value),
        "Invalid start date."
    );

const optionalDateSchema = z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
        (value) =>
            value === null ||
            (DATE_ONLY_PATTERN.test(value) && isValidDateOnly(value)),
        "Invalid end date."
    );

const optionalUrlSchema = z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
        (value) => value === null || /^https?:\/\/\S+$/i.test(value),
        "URL must start with http:// or https://."
    );

const evidenceItemSchema = z.object({
    id: z
        .string()
        .trim()
        .max(80)
        .regex(/^[a-zA-Z0-9-]*$/)
        .optional()
        .default(""),
    label: z
        .string()
        .trim()
        .min(1, "Evidence title is required.")
        .max(120, "Evidence title must be at most 120 characters."),
    type: z.enum(EVIDENCE_TYPE_IDS),
    url: z
        .string()
        .trim()
        .max(500)
        .refine(
            (value) => /^https?:\/\/\S+$/i.test(value),
            "Evidence URL must start with http:// or https://."
        ),
});

const evidenceListSchema = z
    .array(evidenceItemSchema)
    .max(50, "Maximum of 50 evidence items per project.");

const projectFormSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(2, "Title must be at least 2 characters.")
            .max(140, "Title must be at most 140 characters."),
        slug: z.string().trim().max(140).optional().default(""),
        description: z
            .string()
            .trim()
            .min(10, "Description must be at least 10 characters.")
            .max(2000, "Description must be at most 2000 characters."),
        readme_md: z
            .string()
            .trim()
            .max(50000, "README must be at most 50,000 characters.")
            .optional()
            .transform((value) => (value && value.length > 0 ? value : null)),
        category: z
            .string()
            .trim()
            .min(1, "Category is required.")
            .max(60, "Category slug is too long."),
        project_type: z.enum(PROJECT_NATURE_IDS).optional().default("real"),
        tech_stack: z.string().max(1000).optional().default(""),
        roles: z.string().max(1000).optional().default(""),
        demo_url: optionalUrlSchema,
        repo_url: optionalUrlSchema,
        start_date: startDateSchema,
        end_date: optionalDateSchema,
        team_contribution: z
            .string()
            .trim()
            .max(1000, "Contribution must be at most 1000 characters.")
            .optional()
            .transform((value) => (value && value.length > 0 ? value : null)),
        evidence: z.string().max(60000).optional().default("[]"),
    })
    .refine(
        (data) =>
            !data.end_date ||
            !data.start_date ||
            data.end_date >= data.start_date,
        {
            path: ["end_date"],
            message: "End date cannot be before start date.",
        }
    );

interface ParsedProject {
    kind: ProjectKind;
    title: string;
    slug: string;
    description: string;
    readme_md: string | null;
    category: ProjectRow["category"];
    project_type: ProjectNature;
    tech_stack: string[];
    roles: string[];
    demo_url: string | null;
    repo_url: string | null;
    start_date: string;
    end_date: string | null;
    team_contribution: string | null;
    evidence: ProjectEvidence[];
}

type ParseResult =
    | { ok: true; data: ParsedProject }
    | { ok: false; state: ProjectActionState };

function parseList(value: string, maxItems: number): string[] {
    const seen = new Set<string>();

    return value
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter((item) => {
            const key = item.toLowerCase();

            if (!item || seen.has(key)) {
                return false;
            }

            seen.add(key);
            return true;
        })
        .slice(0, maxItems);
}

function parseProjectForm(formData: FormData): ParseResult {
    const parsed = projectFormSchema.safeParse(
        Object.fromEntries(formData.entries())
    );

    if (!parsed.success) {
        return {
            ok: false,
            state: {
                status: "error",
                message: "Please check the form again.",
                fieldErrors: fieldErrorsFromZod(parsed.error),
            },
        };
    }

    const slug = (parsed.data.slug || slugify(parsed.data.title)).trim();

    if (!SLUG_PATTERN.test(slug)) {
        return {
            ok: false,
            state: {
                status: "error",
                message: "Invalid slug.",
                fieldErrors: {
                    slug: [
                        "Slug may only contain lowercase letters, numbers, and hyphens.",
                    ],
                },
            },
        };
    }

    let evidence: ProjectEvidence[] = [];

    try {
        const evidenceParsed = evidenceListSchema.safeParse(
            JSON.parse(parsed.data.evidence)
        );

        if (!evidenceParsed.success) {
            return {
                ok: false,
                state: {
                    status: "error",
                    message: "Please check the evidence again.",
                    fieldErrors: {
                        evidence: [
                            evidenceParsed.error.issues[0]?.message ??
                                "Invalid evidence.",
                        ],
                    },
                },
            };
        }

        evidence = evidenceParsed.data.map((item, index) => ({
            ...item,
            id:
                item.id ||
                `ev-${Date.now()}-${String(index + 1).padStart(2, "0")}`,
        }));
    } catch {
        return {
            ok: false,
            state: {
                status: "error",
                message: "Invalid evidence format.",
                fieldErrors: {
                    evidence: ["Invalid evidence format."],
                },
            },
        };
    }

    return {
        ok: true,
        data: {
            kind: getProjectKind(parsed.data.category),
            title: parsed.data.title,
            slug,
            description: parsed.data.description,
            readme_md: parsed.data.readme_md,
            category: parsed.data.category,
            project_type: parsed.data.project_type,
            tech_stack: parseList(parsed.data.tech_stack, 20),
            roles: parseList(parsed.data.roles, 10),
            demo_url: parsed.data.demo_url,
            repo_url: parsed.data.repo_url,
            start_date: parsed.data.start_date,
            end_date: parsed.data.end_date,
            team_contribution: parsed.data.team_contribution,
            evidence,
        },
    };
}

function validateImageFile(file: File | null): string | null {
    if (!file) {
        return null;
    }

    if (
        !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)
    ) {
        return "Image must be in PNG, JPG, or WebP format.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image size must be at most 2 MB.";
    }

    return null;
}

async function uploadImage(
    supabase: SupabaseClient,
    file: File,
    slug: string
): Promise<UploadedImage> {
    const rawExtension = file.name.split(".").pop()?.toLowerCase() ?? "png";
    const extension = ["png", "jpg", "jpeg", "webp"].includes(rawExtension)
        ? rawExtension
        : "png";
    const path = `${slug}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
            contentType: file.type,
            cacheControl: "31536000",
            upsert: false,
        });

    if (error) {
        throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

    return { path, publicUrl: data.publicUrl };
}

/**
 * Ensures every master item exists (case-insensitive) in `masterTable` and
 * replaces the project's junction rows in `junctionTable`.
 */
async function syncProjectTaxonomy(
    supabase: SupabaseClient,
    projectId: string,
    names: string[],
    config: {
        masterTable: "tech_stack" | "roles";
        junctionTable: "project_tech_stack" | "project_roles";
        foreignKeyColumn: "tech_id" | "role_id";
        insertExtra?: Record<string, unknown>;
    }
): Promise<void> {
    const { error: deleteError } = await supabase
        .from(config.junctionTable)
        .delete()
        .eq("project_id", projectId);

    if (deleteError) {
        throw new Error(
            `Failed to clear ${config.junctionTable}: ${deleteError.message}`
        );
    }

    if (names.length === 0) {
        return;
    }

    const { data: existingRows, error: fetchError } = await supabase
        .from(config.masterTable)
        .select("id, name");

    if (fetchError) {
        throw new Error(
            `Failed to read ${config.masterTable}: ${fetchError.message}`
        );
    }

    const byLower = new Map<string, string>();
    (existingRows ?? []).forEach((row) => {
        byLower.set(String(row.name).trim().toLowerCase(), String(row.id));
    });

    const missing = names.filter(
        (name) => !byLower.has(name.trim().toLowerCase())
    );

    if (missing.length > 0) {
        const { data: inserted, error: insertError } = await supabase
            .from(config.masterTable)
            .insert(
                missing.map((name) => ({
                    name,
                    ...(config.insertExtra ?? {}),
                }))
            )
            .select("id, name");

        if (insertError) {
            throw new Error(
                `Failed to insert ${config.masterTable}: ${insertError.message}`
            );
        }

        (inserted ?? []).forEach((row) => {
            byLower.set(
                String(row.name).trim().toLowerCase(),
                String(row.id)
            );
        });
    }

    const junctionRows = names
        .map((name) => byLower.get(name.trim().toLowerCase()))
        .filter((id): id is string => Boolean(id))
        .map((foreignId) => ({
            project_id: projectId,
            [config.foreignKeyColumn]: foreignId,
        }));

    if (junctionRows.length > 0) {
        const { error: linkError } = await supabase
            .from(config.junctionTable)
            .insert(junctionRows);

        if (linkError) {
            throw new Error(
                `Failed to link ${config.junctionTable}: ${linkError.message}`
            );
        }
    }
}

async function syncAllProjectRelations(
    supabase: SupabaseClient,
    projectId: string,
    techStack: string[],
    roles: string[]
): Promise<void> {
    await Promise.all([
        syncProjectTaxonomy(supabase, projectId, techStack, {
            masterTable: "tech_stack",
            junctionTable: "project_tech_stack",
            foreignKeyColumn: "tech_id",
        }),
        syncProjectTaxonomy(supabase, projectId, roles, {
            masterTable: "roles",
            junctionTable: "project_roles",
            foreignKeyColumn: "role_id",
        }),
    ]);
}

function revalidatePortfolio(slugs: string[] = []): void {
    revalidateTag(PROJECTS_CACHE_TAG, { expire: 0 });
    revalidateTag(TECH_STACK_CACHE_TAG, { expire: 0 });
    revalidateTag(ROLES_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/project");
    revalidatePath("/about");
    revalidatePath("/cv");
    revalidatePath("/admin");

    new Set(slugs.filter(Boolean)).forEach((slug) => {
        revalidatePath(`/project/${slug}`);
    });
}

function uniqueSlugError(): ProjectActionState {
    return {
        status: "error",
        message: "Slug is already used by another project.",
        fieldErrors: { slug: ["Slug is already used by another project."] },
    };
}

export async function createProjectAction(
    _previousState: ProjectActionState,
    formData: FormData
): Promise<ProjectActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsed = parseProjectForm(formData);

        if (!parsed.ok) {
            return parsed.state;
        }

        const imageFile = getFormFile(formData, "image");
        const imageError = validateImageFile(imageFile);

        if (imageError) {
            return {
                status: "error",
                message: imageError,
                fieldErrors: { image: [imageError] },
            };
        }

        const profileId = await getOrCreateProfileId(supabase);

        const { data: catRow, error: catError } = await supabase
            .from("categories")
            .select("kind")
            .eq("slug", parsed.data.category)
            .maybeSingle();

        if (catError || !catRow) {
            return {
                status: "error",
                message: "Selected category does not exist.",
                fieldErrors: {
                    category: ["Selected category does not exist."],
                },
            };
        }

        let uploaded: UploadedImage | null = null;

        if (imageFile) {
            uploaded = await uploadImage(
                supabase,
                imageFile,
                parsed.data.slug
            );
        }

        const { tech_stack, roles, ...projectFields } = parsed.data;
        const payload: ProjectInsert = {
            ...projectFields,
            kind: catRow.kind as ProjectKind,
            profile_id: profileId,
            featured: false,
            image_url: uploaded?.publicUrl ?? null,
        };

        const { data: created, error } = await supabase
            .from("projects")
            .insert(payload)
            .select("id")
            .single();

        if (error || !created?.id) {
            if (uploaded) {
                await removeStorageFile(supabase, uploaded.publicUrl);
            }

            if (error?.code === "23505") {
                return uniqueSlugError();
            }

            return {
                status: "error",
                message: error?.message ?? "Failed to create project.",
                fieldErrors: {},
            };
        }

        await syncAllProjectRelations(
            supabase,
            String(created.id),
            tech_stack,
            roles
        );

        revalidatePortfolio([parsed.data.slug]);

        return {
            status: "success",
            message: "Project added successfully.",
            fieldErrors: {},
        };
    } catch (error) {
        return {
            status: "error",
            message: actionErrorMessage(error),
            fieldErrors: {},
        };
    }
}

export async function updateProjectAction(
    _previousState: ProjectActionState,
    formData: FormData
): Promise<ProjectActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const id = String(formData.get("id") ?? "");

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid project ID.",
                fieldErrors: {},
            };
        }

        const parsed = parseProjectForm(formData);

        if (!parsed.ok) {
            return parsed.state;
        }

        const imageFile = getFormFile(formData, "image");
        const imageError = validateImageFile(imageFile);

        if (imageError) {
            return {
                status: "error",
                message: imageError,
                fieldErrors: { image: [imageError] },
            };
        }

        const { data: existing, error: existingError } = await supabase
            .from("projects")
            .select("image_url, slug")
            .eq("id", id)
            .maybeSingle();

        if (existingError) {
            return {
                status: "error",
                message: existingError.message,
                fieldErrors: {},
            };
        }

        if (!existing) {
            return {
                status: "error",
                message: "Project not found.",
                fieldErrors: {},
            };
        }

        const { data: catRow, error: catError } = await supabase
            .from("categories")
            .select("kind")
            .eq("slug", parsed.data.category)
            .maybeSingle();

        if (catError || !catRow) {
            return {
                status: "error",
                message: "Selected category does not exist.",
                fieldErrors: {
                    category: ["Selected category does not exist."],
                },
            };
        }

        const { image_url: existingImage, slug: existingSlug } =
            existing as Pick<ProjectRow, "image_url" | "slug">;
        let uploaded: UploadedImage | null = null;

        if (imageFile) {
            uploaded = await uploadImage(
                supabase,
                imageFile,
                parsed.data.slug
            );
        }

        const { tech_stack, roles, ...projectFields } = parsed.data;
        const payload: ProjectUpdate = {
            ...projectFields,
            kind: catRow.kind as ProjectKind,
            image_url: uploaded?.publicUrl ?? existingImage,
        };

        const { error } = await supabase
            .from("projects")
            .update(payload)
            .eq("id", id);

        if (error) {
            if (uploaded) {
                await removeStorageFile(supabase, uploaded.publicUrl);
            }

            if (error.code === "23505") {
                return uniqueSlugError();
            }

            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        await syncAllProjectRelations(supabase, id, tech_stack, roles);

        if (uploaded) {
            await removeStorageFile(supabase, existingImage);
        }

        revalidatePortfolio([existingSlug, parsed.data.slug]);

        return {
            status: "success",
            message: "Project updated successfully.",
            fieldErrors: {},
        };
    } catch (error) {
        return {
            status: "error",
            message: actionErrorMessage(error),
            fieldErrors: {},
        };
    }
}

export async function deleteProjectAction(
    id: string
): Promise<ProjectActionState> {
    try {
        const { supabase } = await requireAdminAction();

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid project ID.",
                fieldErrors: {},
            };
        }

        const { data: existing, error: existingError } = await supabase
            .from("projects")
            .select("image_url, slug")
            .eq("id", id)
            .maybeSingle();

        if (existingError) {
            return {
                status: "error",
                message: existingError.message,
                fieldErrors: {},
            };
        }

        if (!existing) {
            return {
                status: "error",
                message: "Project not found.",
                fieldErrors: {},
            };
        }

        const { error } = await supabase
            .from("projects")
            .delete()
            .eq("id", id);

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        const { image_url: existingImage, slug: existingSlug } =
            existing as Pick<ProjectRow, "image_url" | "slug">;

        await removeStorageFile(supabase, existingImage);
        revalidatePortfolio([existingSlug]);

        return {
            status: "success",
            message: "Project deleted successfully.",
            fieldErrors: {},
        };
    } catch (error) {
        return {
            status: "error",
            message: actionErrorMessage(error),
            fieldErrors: {},
        };
    }
}

export async function logoutAction(): Promise<void> {
    const supabase = await createSupabaseServerClient();

    if (supabase) {
        await supabase.auth.signOut();
    }

    revalidatePath("/", "layout");
    redirect("/login");
}
