"use client";

import { useEffect, useState } from "react";
import MapComponentsView, {
	type MapBounds,
	type MapViewProps,
} from "./MapComponents";

export type { MapBounds, MapViewProps };



/** Leaflet usa DOM al crear iconos; esperamos al montaje en cliente. */
export default function MapView(props: MapViewProps) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted) {
		return (
			<div
				className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-500"
				aria-hidden
			>
				Cargando mapa…
			</div>
		);
	}

	return <MapComponentsView {...props} />;
}
