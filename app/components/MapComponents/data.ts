export function jitterPosition(
    id: string,
    lat: number,
    lng: number,
): [number, number] {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    const angle = ((hash % 360) * Math.PI) / 180;
    const radius = 0.00025 * ((Math.abs(hash) % 8) + 1);
    return [lat + radius * Math.cos(angle), lng + radius * Math.sin(angle)];
}

export function clusterVisual(count: number): {
    bg: string;
    ring: string;
    size: number;
} {
    const size =
        count >= 500
            ? 72
            : count >= 100
                ? 60
                : count >= 50
                    ? 52
                    : count >= 20
                        ? 44
                        : count >= 10
                            ? 38
                            : 32;

    if (count >= 50) return { bg: "#dc2626", ring: "rgba(220,38,38,0.28)", size };
    if (count >= 10) return { bg: "#d97706", ring: "rgba(217,119,6,0.28)", size };
    return { bg: "#2563eb", ring: "rgba(37,99,235,0.28)", size };
}
