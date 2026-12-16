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
import { ACHIEVEMENTS_CACHE_TAG } from "@/lib/data/achievements";
import type {
    AchievementActionState,
    AchievementRow,
} from "@/types/project";

const MAX_CERTIFICATE_SIZE = 5 * 1024 * 1024;
const CERTIFICATE_MIME_TYPE = "application/pdf";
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

const optionalDateSchema = z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
        (value) =>
            value === null ||
            (DATE_ONLY_PATTERN.test(value) && isValidDateOnly(value)),
        "Invalid achievement date."
    );

const certificateUrlSchema = z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))
    .refine(
        (value) => value === null || /^https?:\/\/\S+$/i.test(value),
        "Certificate URL must start with http:// or https://."
    );

const achievementFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Achievement title must be at least 2 characters.")
        .max(160, "Achievement title must be at most 160 characters."),
    description: z
        .string()
        .trim()
        .max(1000, "Description must be at most 1000 characters.")
        .optional()
        .transform((value) => (value && value.length > 0 ? value : null)),
    achieved_at: optionalDateSchema,
    certificate_url: certificateUrlSchema,
    members: z.string().max(1500).optional().default(""),
});

interface UploadedFile {
    path: string;
    publicUrl: string;
}

function parseMembers(value: string): string[] {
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
        .slice(0, 20);
}

function validateCertificateFile(file: File | null): string | null {
    if (!file) {
        return null;
    }

    if (file.type !== CERTIFICATE_MIME_TYPE) {
        return "Certificate must be in PDF format.";
    }

    if (file.size > MAX_CERTIFICATE_SIZE) {
        return "Certificate size must be at most 5 MB.";
    }

    return null;
}

async function uploadCertificate(
    supabase: SupabaseClient,
    file: File,
    prefix: string
): Promise<UploadedFile> {
    const path = `${prefix}-${crypto.randomUUID()}.pdf`;

    const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
            contentType: CERTIFICATE_MIME_TYPE,
            cacheControl: "31536000",
            upsert: false,
        });

    if (error) {
        throw new Error(`Failed to upload certificate: ${error.message}`);
    }

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

    return { path, publicUrl: data.publicUrl };
}

function revalidateAchievements(): void {
    revalidateTag(ACHIEVEMENTS_CACHE_TAG, { expire: 0 });
    revalidatePath("/about");
    revalidatePath("/admin");
}

export async function createAchievementAction(
    _previousState: AchievementActionState,
    formData: FormData
): Promise<AchievementActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const parsed = achievementFormSchema.safeParse(
            Object.fromEntries(formData.entries())
        );

        if (!parsed.success) {
            return {
                status: "error",
                message: "Please check the form again.",
                fieldErrors: fieldErrorsFromZod(parsed.error),
            };
        }

        const certificateFile = getFormFile(formData, "certificate");
        const certificateError = validateCertificateFile(certificateFile);

        if (certificateError) {
            return {
                status: "error",
                message: certificateError,
                fieldErrors: { certificate: [certificateError] },
            };
        }

        const profileId = await getOrCreateProfileId(supabase);

        let uploadedCertificate: UploadedFile | null = null;

        try {
            if (certificateFile) {
                uploadedCertificate = await uploadCertificate(
                    supabase,
                    certificateFile,
                    "achievement-certificate"
                );
            }
        } catch (error) {
            return {
                status: "error",
                message: actionErrorMessage(error),
                fieldErrors: {},
            };
        }

        const { error } = await supabase.from("achievements").insert({
            profile_id: profileId,
            title: parsed.data.title,
            description: parsed.data.description,
            achieved_at: parsed.data.achieved_at,
            certificate_url:
                uploadedCertificate?.publicUrl ?? parsed.data.certificate_url,
            members: parseMembers(parsed.data.members),
        });

        if (error) {
            if (uploadedCertificate) {
                await removeStorageFile(
                    supabase,
                    uploadedCertificate.publicUrl
                );
            }

            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        revalidateAchievements();

        return {
            status: "success",
            message: "Achievement added successfully.",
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

export async function updateAchievementAction(
    _previousState: AchievementActionState,
    formData: FormData
): Promise<AchievementActionState> {
    try {
        const { supabase } = await requireAdminAction();
        const id = String(formData.get("id") ?? "");

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid achievement ID.",
                fieldErrors: {},
            };
        }

        const parsed = achievementFormSchema.safeParse(
            Object.fromEntries(formData.entries())
        );

        if (!parsed.success) {
            return {
                status: "error",
                message: "Please check the form again.",
                fieldErrors: fieldErrorsFromZod(parsed.error),
            };
        }

        const certificateFile = getFormFile(formData, "certificate");
        const certificateError = validateCertificateFile(certificateFile);

        if (certificateError) {
            return {
                status: "error",
                message: certificateError,
                fieldErrors: { certificate: [certificateError] },
            };
        }

        const { data: existing, error: existingError } = await supabase
            .from("achievements")
            .select("certificate_url")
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
                message: "Achievement not found.",
                fieldErrors: {},
            };
        }

        const { certificate_url: existingCertificate } = existing as Pick<
            AchievementRow,
            "certificate_url"
        >;

        let uploadedCertificate: UploadedFile | null = null;

        try {
            if (certificateFile) {
                uploadedCertificate = await uploadCertificate(
                    supabase,
                    certificateFile,
                    "achievement-certificate"
                );
            }
        } catch (error) {
            return {
                status: "error",
                message: actionErrorMessage(error),
                fieldErrors: {},
            };
        }

        const nextCertificate =
            uploadedCertificate?.publicUrl ?? parsed.data.certificate_url;

        const { error } = await supabase
            .from("achievements")
            .update({
                title: parsed.data.title,
                description: parsed.data.description,
                achieved_at: parsed.data.achieved_at,
                certificate_url: nextCertificate,
                members: parseMembers(parsed.data.members),
            })
            .eq("id", id);

        if (error) {
            if (uploadedCertificate) {
                await removeStorageFile(
                    supabase,
                    uploadedCertificate.publicUrl
                );
            }

            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        if (nextCertificate !== existingCertificate) {
            await removeStorageFile(supabase, existingCertificate);
        }

        revalidateAchievements();

        return {
            status: "success",
            message: "Achievement updated successfully.",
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

export async function deleteAchievementAction(
    id: string
): Promise<AchievementActionState> {
    try {
        const { supabase } = await requireAdminAction();

        if (!UUID_PATTERN.test(id)) {
            return {
                status: "error",
                message: "Invalid achievement ID.",
                fieldErrors: {},
            };
        }

        const { data: existing, error: existingError } = await supabase
            .from("achievements")
            .select("certificate_url")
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
                message: "Achievement not found.",
                fieldErrors: {},
            };
        }

        const { error } = await supabase
            .from("achievements")
            .delete()
            .eq("id", id);

        if (error) {
            return {
                status: "error",
                message: error.message,
                fieldErrors: {},
            };
        }

        const { certificate_url: certificateUrl } = existing as Pick<
            AchievementRow,
            "certificate_url"
        >;

        await removeStorageFile(supabase, certificateUrl);
        revalidateAchievements();

        return {
            status: "success",
            message: "Achievement deleted successfully.",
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
