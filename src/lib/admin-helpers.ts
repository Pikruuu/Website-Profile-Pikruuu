import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { DEFAULT_ABOUT } from "@/lib/about";

export const STORAGE_BUCKET = "project-images";

export function actionErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "An error occurred. Please try again.";
}

export function fieldErrorsFromZod(
    error: z.ZodError
): Record<string, string[]> {
    const result: Record<string, string[]> = {};

    error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? "form");
        result[key] = [...(result[key] ?? []), issue.message];
    });

    return result;
}

export function getFormFile(formData: FormData, name: string): File | null {
    const entry = formData.get(name);

    return entry instanceof File && entry.size > 0 ? entry : null;
}

export function getStoragePath(publicUrl: string | null): string | null {
    if (!publicUrl) {
        return null;
    }

    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const index = publicUrl.indexOf(marker);

    if (index === -1) {
        return null;
    }

    return decodeURIComponent(
        publicUrl.slice(index + marker.length).split("?")[0] ?? ""
    );
}

export async function removeStorageFile(
    supabase: SupabaseClient,
    publicUrl: string | null
): Promise<void> {
    const path = getStoragePath(publicUrl);

    if (!path) {
        return;
    }

    await supabase.storage.from(STORAGE_BUCKET).remove([path]);
}

export async function getOrCreateProfileId(
    supabase: SupabaseClient
): Promise<string> {
    const { data: existing, error: selectError } = await supabase
        .from("profile")
        .select("id")
        .limit(1)
        .maybeSingle();

    if (selectError) {
        throw new Error(`Failed to read profile: ${selectError.message}`);
    }

    if (existing?.id) {
        return existing.id as string;
    }

    const { data: created, error: insertError } = await supabase
        .from("profile")
        .insert({
            full_name: DEFAULT_ABOUT.name,
            nickname: DEFAULT_ABOUT.nickname,
            education: DEFAULT_ABOUT.education,
            location: DEFAULT_ABOUT.location,
            email: DEFAULT_ABOUT.email,
            summary: DEFAULT_ABOUT.summary,
            github_url: DEFAULT_ABOUT.githubUrl,
            linkedin_url: DEFAULT_ABOUT.linkedinUrl,
            website_url: DEFAULT_ABOUT.websiteUrl,
            availability_label: DEFAULT_ABOUT.availabilityLabel,
            current_semester: DEFAULT_ABOUT.currentSemester,
        })
        .select("id")
        .single();

    if (insertError || !created?.id) {
        throw new Error(
            `Failed to create profile: ${insertError?.message ?? "Unknown error"}`
        );
    }

    return created.id as string;
}
