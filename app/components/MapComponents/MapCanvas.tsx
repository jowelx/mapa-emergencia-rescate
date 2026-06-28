import { useCallback, useMemo, useRef } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, ZoomControl } from "react-leaflet";
import { REPORT_TYPES } from "@/lib/types";
import { timeAgo } from "@/lib/format";
import { xShareHref, whatsappShareHref } from "@/lib/share";
import LinkText from "../LinkText";
import EdificiosAfectadosLayer from "../EdificiosAfectadosLayer";
import MissingClusterLayer from "./MissingLayer";
import {
    BoundsHandler,
    ClickHandler,
    EscClosePopup,
    FitToBoundsHandler,
    FlyToHandler,
    ResizeHandler,
} from "./handlers";
import { draftIcon, markerIcon } from "./ui-utils";
import type { MapViewProps } from "./types";

export default function MapCanvas({
    reports,
    missingMarkers = [],
    showMissingOnMap = true,
    onBoundsChange,
    draft,
    onPick,
    onResolve,
    onConfirm,
    confirmed,
    isAdmin,
    focus,
    center,
    zoom,
    fitRequest = null,
    showEdificios = false,
}: MapViewProps) {
    const markerRefs = useRef<Map<string, L.Marker>>(new Map());
    const getMarker = useCallback((id: string) => markerRefs.current.get(id), []);
    const draftMarkerIcon = useMemo(() => draftIcon(), []);

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            scrollWheelZoom
            zoomControl={false}
            className="h-full w-full"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ZoomControl position="topright" />
            <ResizeHandler />
            <FlyToHandler focus={focus} getMarker={getMarker} />
            <FitToBoundsHandler fitRequest={fitRequest} />
            <EscClosePopup />
            {showEdificios && <EdificiosAfectadosLayer />}
            <BoundsHandler onBoundsChange={onBoundsChange} />
            <ClickHandler onPick={onPick} />

            {showMissingOnMap && (
                <MissingClusterLayer markers={missingMarkers} markerRefs={markerRefs} />
            )}

            {reports.map((report) => (
                <Marker
                    key={report.id}
                    position={[report.lat, report.lng]}
                    icon={markerIcon(report.type)}
                    ref={(marker) => {
                        if (marker) markerRefs.current.set(report.id, marker);
                        else markerRefs.current.delete(report.id);
                    }}
                >
                    <Popup>
                        <div className="space-y-1.5 text-sm">
                            <p className="font-semibold">
                                {REPORT_TYPES[report.type].emoji} {REPORT_TYPES[report.type].label}
                            </p>
                            {report.photoUrl && (
                                <a
                                    href={report.photoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Ver foto en grande"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={report.photoUrl}
                                        alt="Foto del reporte"
                                        loading="lazy"
                                        className="my-1 max-h-52 w-full rounded-lg bg-slate-100 object-contain"
                                    />
                                </a>
                            )}
                            <p className="font-medium">{report.place}</p>
                            {report.affected > 0 && (
                                <p className="text-xs text-slate-600">
                                    Personas afectadas / atrapadas: {report.affected}
                                </p>
                            )}
                            {report.needs && (
                                <p className="break-words text-slate-600">
                                    Necesidad: <LinkText text={report.needs} />
                                </p>
                            )}
                            <p
                                className="text-xs text-slate-500"
                                title={new Date(report.createdAt).toLocaleString("es-VE")}
                            >
                                🕒 {timeAgo(report.createdAt)} · {new Date(report.createdAt).toLocaleString("es-VE")}
                            </p>
                            <div className="mt-2 flex gap-1.5">
                                <a
                                    href={xShareHref(report)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Compartir en X"
                                    style={{ color: "#ffffff" }}
                                    className="flex flex-1 items-center justify-center gap-1 rounded-md bg-black px-2 py-1.5 text-xs font-semibold no-underline transition hover:opacity-90"
                                >
                                    <span aria-hidden className="font-bold">
                                        X
                                    </span>{" "}
                                    Compartir
                                </a>
                                <a
                                    href={whatsappShareHref(report)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Compartir por WhatsApp"
                                    style={{ color: "#0f172a" }}
                                    className="flex flex-1 items-center justify-center gap-1 rounded-md bg-[#4ade80] px-2 py-1.5 text-xs font-bold no-underline transition hover:brightness-95"
                                >
                                    WhatsApp
                                </a>
                            </div>
                            <button
                                type="button"
                                onClick={() => onConfirm(report.id)}
                                disabled={confirmed.has(report.id)}
                                title={
                                    confirmed.has(report.id)
                                        ? "Ya confirmaste este reporte"
                                        : "Yo tambien veo esto"
                                }
                                className={`mt-2 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold transition ${confirmed.has(report.id)
                                        ? "border-slate-200 bg-slate-100 text-slate-500"
                                        : "border-sky-200 text-sky-700 hover:bg-sky-50"
                                    }`}
                            >
                                ✓ Yo tambien veo esto · {report.confirmations}
                            </button>
                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={() => onResolve(report.id)}
                                    className="mt-1 block text-xs font-medium text-emerald-700 underline"
                                >
                                    Marcar como atendido (limpiar del mapa)
                                </button>
                            )}
                        </div>
                    </Popup>
                </Marker>
            ))}

            {draft && <Marker position={[draft.lat, draft.lng]} icon={draftMarkerIcon} />}
        </MapContainer>
    );
}
