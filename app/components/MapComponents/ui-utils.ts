import L from "leaflet";
import { REPORT_TYPES, type ReportType } from "@/lib/types";
import { clusterVisual } from "./data";

const iconCache = new Map<ReportType, L.DivIcon>();

export function markerIcon(type: ReportType): L.DivIcon {
    const cached = iconCache.get(type);
    if (cached) return cached;
    const meta = REPORT_TYPES[type];
    const icon = L.divIcon({
        className: "emergency-marker",
        html: `<span class="emergency-pin" style="background:${meta.color}"><span class="emergency-pin__icon">${meta.icon}</span></span>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -30],
    });
    iconCache.set(type, icon);
    return icon;
}

export function clusterIcon(count: number): L.DivIcon {
    const { bg, ring, size } = clusterVisual(count);
    const inner = Math.round(size * 0.72);
    const label = count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
    const fontSize = inner < 36 ? 11 : 13;
    return L.divIcon({
        className: "",
        html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${ring};display:flex;align-items:center;justify-content:center;"><div style="width:${inner}px;height:${inner}px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-size:${fontSize}px;font-weight:700;font-family:system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.35);">${label}</div></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
}

export function draftIcon(): L.DivIcon {
    return L.divIcon({
        className: "emergency-marker",
        html: '<span class="emergency-pin emergency-pin--draft"></span>',
        iconSize: [34, 34],
        iconAnchor: [17, 34],
    });
}
