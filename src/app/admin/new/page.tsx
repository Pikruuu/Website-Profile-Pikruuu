import ProjectForm from "@/components/admin/ProjectForm";
import {
    getAdminCategoriesList,
    getAdminRolesList,
    getAdminTechStackList,
} from "@/lib/data/settings";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
    const [categories, techStackRows, roleRows] = await Promise.all([
        getAdminCategoriesList(),
        getAdminTechStackList(),
        getAdminRolesList(),
    ]);

    return (
        <ProjectForm
            mode="create"
            categories={categories}
            technologies={techStackRows.map((item) => item.name)}
            roles={roleRows.map((item) => item.name)}
        />
    );
}
