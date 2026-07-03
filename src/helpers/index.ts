export function getInitials(email: string) {
    if (!email) return "MM";
    const name = email.split("@")[0];
    if (/[._-]/.test(name)) {
        const parts = name.split(/[._-]/);
        return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}