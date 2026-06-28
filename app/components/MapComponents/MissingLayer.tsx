import { useCallback, useEffect, useMemo, useState } from "react";
import { Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import Supercluster, { type AnyProps, type ClusterProperties } from "supercluster";
import { REPORT_TYPES } from "@/lib/types";
import type { MissingMapMarker } from "@/lib/missing";
import { jitterPosition } from "./data";
import { clusterIcon, markerIcon } from "./ui-utils";
import type { MarkerRefs, MissingProps } from "./types";

type ClusterFeature = ReturnType<Supercluster<MissingProps>["getClusters"]>[number];
type ClusterOrPoint = (ClusterProperties & AnyProps) | MissingProps;

export default function MissingClusterLayer({
    markers,
    markerRefs,
}: {
    markers: MissingMapMarker[];
    markerRefs: MarkerRefs;
}) {
    const map = useMap();
    const [clusters, setClusters] = useState<ClusterFeature[]>([]);

    const sc = useMemo(() => {
        const index = new Supercluster<MissingProps>({ radius: 60, maxZoom: 17 });
        index.load(
            markers.map((marker) => ({
                type: "Feature" as const,
                geometry: {
                    type: "Point" as const,
                    coordinates: [marker.lng, marker.lat],
                },
                properties: {
                    id: marker.id,
                    name: marker.name,
                    age: marker.age,
                    nationality: marker.nationality,
                    lastSeen: marker.lastSeen,
                    photoUrl: marker.photoUrl,
                },
            })),
        );
        return index;
    }, [markers]);

    const updateClusters = useCallback(() => {
        const bounds = map.getBounds();
        setClusters(
            sc.getClusters(
                [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
                Math.floor(map.getZoom()),
            ),
        );
    }, [map, sc]);

    useEffect(() => {
        updateClusters();
    }, [updateClusters]);

    useMapEvents({ moveend: updateClusters, zoomend: updateClusters });

    return (
        <>
            {clusters.map((feature) => {
                const [lng, lat] = feature.geometry.coordinates;
                const props = feature.properties as ClusterOrPoint;

                if ("cluster" in props && props.cluster) {
                    const count = props.point_count as number;
                    const clusterId = props.cluster_id as number;
                    return (
                        <Marker
                            key={`cluster-${clusterId}`}
                            position={[lat, lng]}
                            icon={clusterIcon(count)}
                            eventHandlers={{
                                click: () => {
                                    const zoom = sc.getClusterExpansionZoom(clusterId);
                                    map.flyTo([lat, lng], zoom, { duration: 0.5 });
                                },
                            }}
                        />
                    );
                }

                const point = props as MissingProps;
                const [jitterLat, jitterLng] = jitterPosition(point.id, lat, lng);
                const markerId = `missing:${point.id}`;
                const personMeta = [
                    point.age !== null ? `${point.age} anos` : null,
                    point.nationality || null,
                ]
                    .filter(Boolean)
                    .join(" · ");

                return (
                    <Marker
                        key={markerId}
                        position={[jitterLat, jitterLng]}
                        icon={markerIcon("missing")}
                        ref={(marker) => {
                            if (marker) markerRefs.current.set(markerId, marker);
                            else markerRefs.current.delete(markerId);
                        }}
                    >
                        <Popup>
                            <div className="space-y-1.5 text-sm">
                                <p className="font-semibold">{REPORT_TYPES.missing.emoji} Se busca</p>
                                {point.photoUrl && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={point.photoUrl}
                                        alt={`Foto de ${point.name}`}
                                        loading="lazy"
                                        className="my-1 max-h-52 w-full rounded-lg bg-slate-100 object-contain"
                                    />
                                )}
                                <p className="font-medium">{point.name}</p>
                                {personMeta && <p className="text-xs text-slate-600">{personMeta}</p>}
                                {point.lastSeen && <p className="text-slate-600">📍 {point.lastSeen}</p>}
                                <a
                                    href="#e-directory"
                                    className="mt-1 inline-block text-xs font-medium text-purple-700 underline"
                                >
                                    Ver ficha completa →
                                </a>
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </>
    );
}
