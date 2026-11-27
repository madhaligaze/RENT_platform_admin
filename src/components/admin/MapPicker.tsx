"use client";

import { useEffect, useRef } from "react";
import type { Map as MLMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const ALMATY: [number, number] = [76.93, 43.25];

/** Точка объекта: касание по карте ставит метку, метку можно перетащить. */
export function MapPicker({
  lat,
  lng,
  color,
  onChange,
}: {
  lat: number | null;
  lng: number | null;
  color: string;
  onChange: (lat: number, lng: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled || !box.current) return;
      ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      const m = new ml.Map({
        container: box.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: lat != null && lng != null ? [lng, lat] : ALMATY,
        zoom: lat != null ? 15 : 11,
        attributionControl: { compact: true },
      });
      m.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      map.current = m;
      const place = (lngLat: [number, number]) => {
        if (!marker.current) {
          marker.current = new ml.Marker({ color, draggable: true }).setLngLat(lngLat).addTo(m);
          marker.current.on("dragend", () => {
            const p = marker.current!.getLngLat();
            cb.current(+p.lat.toFixed(6), +p.lng.toFixed(6));
          });
        } else marker.current.setLngLat(lngLat);
      };
      if (lat != null && lng != null) place([lng, lat]);
      m.on("click", (e) => {
        place([e.lngLat.lng, e.lngLat.lat]);
        cb.current(+e.lngLat.lat.toFixed(6), +e.lngLat.lng.toFixed(6));
      });
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // Карта создаётся один раз; дальнейшие изменения координат идут через маркер.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lat != null && lng != null && marker.current) marker.current.setLngLat([lng, lat]);
  }, [lat, lng]);

  return <div ref={box} className="h-72 w-full overflow-hidden rounded-xl bg-ink/5 sm:h-96" />;
}
