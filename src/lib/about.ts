import type { ProfileRow } from "@/types/project";

export interface AboutContent {
    name: string;
    nickname: string;
    education: string;
    location: string;
    email: string;
    summary: string;
    githubUrl: string;
    linkedinUrl: string;
    websiteUrl: string;
    availabilityLabel: string;
    currentSemester: string;
}

export const DEFAULT_ABOUT: AboutContent = {
    name: "Muhammad Fikri Al Fathoni",
    nickname: "Fikri",
    education: "Bachelor of Information Technology, Telkom University (5th Semester)",
    location: "Surabaya",
    email: "alfathonimuhammadfikri@gmail.com",
    summary:
        "I'm an Information Technology student, developer, and problem solver who loves turning ideas into real impact. I enjoy exploring new technologies and building digital solutions that are useful, efficient, and meaningful.",
    githubUrl: "https://github.com/Pikruuu",
    linkedinUrl:
        "https://linkedin.com/in/muhammad-fikri-al-fathoni-6ab0b529a",
    websiteUrl: "https://fikri.voxsight.id/",
    availabilityLabel: "Open to research & engineering roles",
    currentSemester: "5th Semester • B.IT",
};

export function getAboutContent(profile: ProfileRow): AboutContent {
    return {
        name: profile.full_name?.trim() || DEFAULT_ABOUT.name,
        nickname: profile.nickname?.trim() || DEFAULT_ABOUT.nickname,
        education: profile.education?.trim() || DEFAULT_ABOUT.education,
        location: profile.location?.trim() || DEFAULT_ABOUT.location,
        email: profile.email?.trim() || DEFAULT_ABOUT.email,
        summary: profile.summary?.trim() || DEFAULT_ABOUT.summary,
        githubUrl: profile.github_url?.trim() || DEFAULT_ABOUT.githubUrl,
        linkedinUrl:
            profile.linkedin_url?.trim() || DEFAULT_ABOUT.linkedinUrl,
        websiteUrl: profile.website_url?.trim() || DEFAULT_ABOUT.websiteUrl,
        availabilityLabel:
            profile.availability_label?.trim() ||
            DEFAULT_ABOUT.availabilityLabel,
        currentSemester:
            profile.current_semester?.trim() || DEFAULT_ABOUT.currentSemester,
    };
}
