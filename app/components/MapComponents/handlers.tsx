import { useEffect, useRef } from "react";
import L from "leaflet";
import { useMap, useMapEvents } from "react-leaflet";
import type { FitRequest, MapBounds, MapFocus } from "./types";

export function FlyToHandler({
    focus,
    getMarker,
}: {
    focus: MapFocus;
    getMarker: (id: string) => L.Marker | undefined;
}) {
    const map = useMap();
    const lastTs = useRef<number | null>(null);

    useEffect(() => {
        if (!focus || focus.ts === lastTs.current) return;
        lastTs.current = focus.ts;
        map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 16), {
            duration: 1,
        });
        if (focus.id) {
            const id = focus.id;
            map.once("moveend", () => {
                getMarker(id)?.openPopup();
            });
        }
    }, [focus, map, getMarker]);

    return null;
}

export function EscClosePopup() {
    const map = useMap();

    useEffect(() => {
        const modalOpen = () =>
            !!document.querySelector('[role="dialog"][aria-modal="true"]:not(.hidden)');
        const popupOpen = () => !!document.querySelector(".leaflet-popup");

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            if (modalOpen()) return;
            if (popupOpen()) {
                map.closePopup();
                event.stopPropagation();
            }
        };

        const onPointerDown = (event: MouseEvent) => {
            if (!popupOpen() || modalOpen()) return;
            if (map.getContainer().contains(event.target as Node)) return;
            map.closePopup();
        };

        window.addEventListener("keydown", onKey, true);
        document.addEventListener("mousedown", onPointerDown, true);
        return () => {
            window.removeEventListener("keydown", onKey, true);
            document.removeEventListener("mousedown", onPointerDown, true);
        };
    }, [map]);

    return null;
}

export function FitToBoundsHandler({ fitRequest }: { fitRequest: FitRequest }) {
    const map = useMap();
    const lastTs = useRef<number | null>(null);

    useEffect(() => {
        if (!fitRequest || fitRequest.ts === lastTs.current) return;
        lastTs.current = fitRequest.ts;
        const points = fitRequest.points;
        if (points.length === 0) return;
        if (points.length === 1) {
            map.flyTo([points[0].lat, points[0].lng], Math.max(map.getZoom(), 15), {
                duration: 0.6,
            });
            return;
        }
        const bounds = L.latLngBounds(
            points.map((point) => [point.lat, point.lng] as [number, number]),
        );
        map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 16, duration: 0.6 });
    }, [fitRequest, map]);

    return null;
}

export function ResizeHandler() {
    const map = useMap();

    useEffect(() => {
        const invalidate = () => map.invalidateSize();
        const timeout = setTimeout(invalidate, 200);
        window.addEventListener("resize", invalidate);
        window.addEventListener("orientationchange", invalidate);

        let observer: ResizeObserver | null = null;
        if (typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(() => map.invalidateSize());
            observer.observe(map.getContainer());
        }

        return () => {
            clearTimeout(timeout);
            window.removeEventListener("resize", invalidate);
            window.removeEventListener("orientationchange", invalidate);
            observer?.disconnect();
        };
    }, [map]);

    return null;
}

export function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
    useMapEvents({
        click(event) {
            onPick(event.latlng.lat, event.latlng.lng);
        },
    });
    return null;
}

export function BoundsHandler({
    onBoundsChange,
}: {
    onBoundsChange?: (bounds: MapBounds) => void;
}) {
    const map = useMap();

    useEffect(() => {
        if (!onBoundsChange) return;
        const emit = () => {
            const bounds = map.getBounds();
            onBoundsChange({
                north: bounds.getNorth(),
                south: bounds.getSouth(),
                east: bounds.getEast(),
                west: bounds.getWest(),
            });
        };

        emit();
        map.on("moveend", emit);
        map.on("zoomend", emit);
        return () => {
            map.off("moveend", emit);
            map.off("zoomend", emit);
        };
    }, [map, onBoundsChange]);

    return null;
}
