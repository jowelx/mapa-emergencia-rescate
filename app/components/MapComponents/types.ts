import type L from "leaflet";
import type { EmergencyReport } from "@/lib/types";
import type { MissingMapMarker } from "@/lib/missing";

export type MapBounds = {
	north: number;
	south: number;
	east: number;
	west: number;
};

export type MapFocus = {
	lat: number;
	lng: number;
	ts: number;
	id?: string;
} | null;

export type FitRequest = {
	points: { lat: number; lng: number }[];
	ts: number;
} | null;

export type MissingProps = {
	id: string;
	name: string;
	age: number | null;
	nationality: string;
	lastSeen: string;
	photoUrl: string | null;
};

export type MarkerRefs = React.MutableRefObject<Map<string, L.Marker>>;

export interface MapViewProps {
	reports: EmergencyReport[];
	missingMarkers?: MissingMapMarker[];
	showMissingOnMap?: boolean;
	onBoundsChange?: (bounds: MapBounds) => void;
	draft: { lat: number; lng: number } | null;
	onPick: (lat: number, lng: number) => void;
	onResolve: (id: string) => void;
	onConfirm: (id: string) => void;
	confirmed: Set<string>;
	isAdmin: boolean;
	focus: MapFocus;
	center: [number, number];
	zoom: number;
	fitRequest?: FitRequest;
	showEdificios?: boolean;
}
