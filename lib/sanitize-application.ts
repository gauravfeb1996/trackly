
type ApplicationInput = {
    id: string;
    designation: string;
    stage: string;
    status: string;
    createdOn: Date;
    company: {
        name: string;
        logo?: string | null;
    };
};

const statusAccentMap: Record<string, string> = {
    applied: "bg-blue-500",
    screening: "bg-purple-500",
    interview: "bg-indigo-500",
    offer: "bg-amber-500",
    rejected: "bg-red-500",
    accepted: "bg-emerald-500",
};

export function sanitizeApplication(app: ApplicationInput) {
    const companyName = app.company.name;

    return {
        id: app.id,
        company: companyName,
        role: app.designation,
        stage: app.stage.toLowerCase(),
        appliedOn: new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        }).format(new Date(app.createdOn)),
        status: app.status.toLowerCase(),
        initials: companyName.charAt(0).toLowerCase(),
        accent:
            statusAccentMap[app.status.toLowerCase()] ??
            "bg-gray-500",
    };
}
