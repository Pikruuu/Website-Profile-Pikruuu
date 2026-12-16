"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath, revalidateTag } from "next/cache";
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
import {
    CATEGORIES_CACHE_TAG,
    ROLES_CACHE_TAG,
    SETTINGS_CACHE_TAG,
    TECH_STACK_CACHE_TAG,
} from "@/lib/data/settings";
import { slugify } from "@/lib/projects";
import {
    type ProjectKind,
    type SettingsActionState,
    type UploadedImage,
} from "@/types/project";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
    "image/png",
    "image/jpeg",
    "image/webp",
] as const;
const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

const optionalShortText = (max: number) =>
    z
        .string()
        .trim()
        .max(max)
        .optional()
        .transform((value) => (value && value.length > 0 ? value : null));

const aboutSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters.")
        .max(120, "Name must be at most 120 characters."),
    nickname: z
        .string()
        .trim()
        .min(1, "Nickname is required.")
        .max(80, "Nickname must be at most 80 characters."),
    education: z
        .string()
        .trim()
        .min(2, "Education must be at least 2 characters.")
        .max(200, "Education must be at most 200 characters."),
    location: z
        .string()
        .trim()
        .min(2, "Location must be at least 2 characters.")
        .max(120, "Location must be at most 120 characters."),
    email: z
        .string()
        .trim()
        .email("Invalid email format.")
        .max(160, "Email must be at most 160 characters."),
    summary: z
        .string()
        .trim()
        .min(10, "Summary must be at least 10 characters.")
        .max(1500, "Summary must be at most 1500 characters."),
    github_url: optionalUrlSchema,
    linkedin_url: optionalUrlSchema,
    website_url: optionalUrlSchema,
    availability_label: optionalShortText(120),
    current_semester: optionalShortText(80),
});

function validateImageFile(file: File | null, label: string): string | null {
    if (!file) {
        return null;
    }

    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        return `${label} must be in PNG, JPG, or WebP format.`;
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return `${label.toLowerCase()} size must be at most 2 MB.`;
    }

    return null;
}

async function uploadImage(
    supabase: SupabaseClient,
    file: File,
    prefix: string
): Promise<UploadedImage> {
    const rawExtension = file.name.split(".").pop()?.toLowerCase() ?? "png";
    const extension = ["png", "jpg", "jpeg", "webp"].includes(rawExtension)
        ? rawExtension
        : "png";
    const path = `${prefix}-${crypto.randomUUID()}.${extension}`;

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

function revalidateProfilePaths(): void {
    revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/cv");
    revalidatePath("/admin");
}

function revalidateTaxonomyPaths(): void {
    revalidateTag(TECH_STACK_CACHE_TAG, { expire: 0 });
    revalidateTag(ROLES_CACHE_TAG, { expire: 0 });
    revalidateTag(CATEGORIES_CACHE_TAG, { expire: 0 });
    revalidateTag(PROJECTS_CACHE_TAG, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/cv");
    revalidatePath("/project");
    revalidatePath("/admin");
    revalidatePath("/admin/new");
}

export async function updateAboutAction(
    _previousState: SettingsActionState,
    formData: FormData
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsed = aboutSchema.safeParse(
            Object.fromEntries(formData.entries())
        );

        if (!parsed.success) {
            return {
                status: "error",
                message: "Please check the form again.",
                fieldErrors: fieldErrorsFromZod(parsed.error),
            };
        }

        const profileId = await getOrCreateProfileId(supabase);

        const { error } = await supabase
            .from("profile")
            .update({
                full_name: parsed.data.name,
                nickname: parsed.data.nickname,
                education: parsed.data.education,
                location: parsed.data.location,
                email: parsed.data.email,
                summary: parsed.data.summary,
                github_url: parsed.data.github_url,
                linkedin_url: parsed.data.linkedin_url,
                website_url: parsed.data.website_url,
                availability_label: parsed.data.availability_label,
                current_semester: parsed.data.current_semester,
            })
            .eq("id", profileId);

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateProfilePaths();

        return {
            status: "success",
            message: "Profile updated successfully.",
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

export async function updateProfileImageAction(
    _previousState: SettingsActionState,
    formData: FormData
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const profileFile = getFormFile(formData, "profile_image");
        const profileError = validateImageFile(profileFile, "Profile photo");

        if (profileError) {
            return {
                status: "error",
                message: profileError,
                fieldErrors: { profile_image: [profileError] },
            };
        }

        if (!profileFile) {
            return {
                status: "error",
                message: "Please select a profile photo first.",
                fieldErrors: {},
            };
        }

        const profileId = await getOrCreateProfileId(supabase);

        const { data: existing, error: existingError } = await supabase
            .from("profile")
            .select("photo_url")
            .eq("id", profileId)
            .maybeSingle();

        if (existingError) {
            return {
                status: "error",
                message: existingError.message,
                fieldErrors: {},
            };
        }

        const existingPhoto =
            (existing?.photo_url as string | null | undefined) ?? null;

        let uploadedProfile: UploadedImage;

        try {
            uploadedProfile = await uploadImage(
                supabase,
                profileFile,
                "profile"
            );
        } catch (error) {
            return {
                status: "error",
                message: actionErrorMessage(error),
                fieldErrors: {},
            };
        }

        const { error } = await supabase
            .from("profile")
            .update({ photo_url: uploadedProfile.publicUrl })
            .eq("id", profileId);

        if (error) {
            await removeStorageFile(supabase, uploadedProfile.publicUrl);

            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        await removeStorageFile(supabase, existingPhoto);
        revalidateProfilePaths();

        return {
            status: "success",
            message: "Profile photo updated successfully.",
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

const taxonomyNameSchema = z
    .string()
    .trim()
    .min(1, "Name cannot be empty.")
    .max(50, "Name must be at most 50 characters.");

export async function addTechStackItemAction(
    name: string
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsedName = taxonomyNameSchema.safeParse(name);

        if (!parsedName.success) {
            const msg = parsedName.error.issues[0]?.message ?? "Invalid name.";
            return {
                status: "error",
                message: msg,
                fieldErrors: { name: [msg] },
            };
        }

        const { data: dup } = await supabase
            .from("tech_stack")
            .select("id")
            .ilike("name", parsedName.data)
            .maybeSingle();

        if (dup) {
            return {
                status: "error",
                message: "This item already exists.",
                fieldErrors: { name: ["This item already exists."] },
            };
        }

        const { error } = await supabase.from("tech_stack").insert({
            name: parsedName.data,
        });

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Added successfully.",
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

export async function deleteTechStackItemAction(
    id: string
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid ID.",
                fieldErrors: {},
            };
        }

        const { error } = await supabase
            .from("tech_stack")
            .delete()
            .eq("id", id);

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Deleted successfully.",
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

export async function addRoleItemAction(
    name: string
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsedName = taxonomyNameSchema.safeParse(name);

        if (!parsedName.success) {
            const msg = parsedName.error.issues[0]?.message ?? "Invalid role.";
            return {
                status: "error",
                message: msg,
                fieldErrors: { name: [msg] },
            };
        }

        const { data: dup } = await supabase
            .from("roles")
            .select("id")
            .ilike("name", parsedName.data)
            .maybeSingle();

        if (dup) {
            return {
                status: "error",
                message: "This role already exists.",
                fieldErrors: { name: ["This role already exists."] },
            };
        }

        const { error } = await supabase.from("roles").insert({
            name: parsedName.data,
        });

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Role added successfully.",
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

export async function deleteRoleItemAction(
    id: string
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid ID.",
                fieldErrors: {},
            };
        }

        const { error } = await supabase.from("roles").delete().eq("id", id);

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Role deleted successfully.",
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

const categoryLabelSchema = z
    .string()
    .trim()
    .min(1, "Category name cannot be empty.")
    .max(60, "Category name must be at most 60 characters.");

export async function addCategoryItemAction(
    label: string,
    kind: ProjectKind,
    usesTechStack: boolean
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsedLabel = categoryLabelSchema.safeParse(label);

        if (!parsedLabel.success) {
            const msg =
                parsedLabel.error.issues[0]?.message ??
                "Invalid category name.";
            return {
                status: "error",
                message: msg,
                fieldErrors: { label: [msg] },
            };
        }

        if (kind !== "project" && kind !== "publication") {
            return {
                status: "error",
                message: "Invalid category kind.",
                fieldErrors: {},
            };
        }

        const slug = slugify(parsedLabel.data);

        if (!slug) {
            return {
                status: "error",
                message: "Category name must contain letters or numbers.",
                fieldErrors: {
                    label: ["Category name must contain letters or numbers."],
                },
            };
        }

        const { data: existing } = await supabase
            .from("categories")
            .select("id")
            .or(`slug.eq.${slug},label.ilike.${parsedLabel.data}`)
            .limit(1);

        if (existing && existing.length > 0) {
            return {
                status: "error",
                message: "This category already exists.",
                fieldErrors: { label: ["This category already exists."] },
            };
        }

        const { error } = await supabase.from("categories").insert({
            slug,
            label: parsedLabel.data,
            kind,
            uses_tech_stack: usesTechStack,
            sort_order: 100,
        });

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Category added successfully.",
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

export async function deleteCategoryItemAction(
    id: string
): Promise<SettingsActionState> {
    try {
        const { supabase } = await requireAdminAction();

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid ID.",
                fieldErrors: {},
            };
        }

        const { error } = await supabase
            .from("categories")
            .delete()
            .eq("id", id);

        if (error) {
            if (error.code === "23503") {
                return {
                    status: "error",
                    message:
                        "Cannot delete category because it is used by existing projects.",
                    fieldErrors: {},
                };
            }

            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateTaxonomyPaths();

        return {
            status: "success",
            message: "Category deleted successfully.",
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
