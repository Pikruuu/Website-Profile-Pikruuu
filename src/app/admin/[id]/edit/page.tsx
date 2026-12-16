import { notFound } from "next/navigation";
import ProjectForm from "@/components/admin/ProjectForm";
import { getAdminProjectById } from "@/lib/data/projects";
import {
    getAdminCategoriesList,
    getAdminRolesList,
    getAdminTechStackList,
} from "@/lib/data/settings";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const [project, categories, techStackRows, roleRows] = await Promise.all([
        getAdminProjectById(id),
        getAdminCategoriesList(),
        getAdminTechStackList(),
        getAdminRolesList(),
    ]);

    if (!project) {
        notFound();
    }

    return (
        <ProjectForm
            mode="edit"
            project={project}
            categories={categories}
            technologies={techStackRows.map((item) => item.name)}
            roles={roleRows.map((item) => item.name)}
        />
    );
}
