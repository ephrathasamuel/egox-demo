import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import type { Category } from '../data/types'
import { CATEGORY_COLORS } from './ui'

// Esri topographic map: English place names (OpenStreetMap's own tiles show local Amharic script).
export const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
export const TILE_ATTRIBUTION = 'Tiles &copy; Esri, HERE, Garmin, FAO, NOAA, USGS, &copy; OpenStreetMap contributors'

// Keeps the view around Ethiopia so the map cannot drift off into empty space.
// Wide enough to leave room to move in every direction at the starting zoom.
export const ETHIOPIA_BOUNDS: [[number, number], [number, number]] = [[-8, 22], [26, 58]]

// Free Esri World Imagery (no key), plus a transparent layer of place names and borders on top.
const SAT_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const LABELS_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'
const SAT_ATTRIBUTION = 'Imagery &copy; Esri, Maxar, Earthstar Geographics and the GIS user community'

export type BaseMap = 'map' | 'satellite'

export function BaseLayers({ base }: { base: BaseMap }) {
  return base === 'satellite' ? (
    <>
      <TileLayer key="sat" url={SAT_URL} attribution={SAT_ATTRIBUTION} maxZoom={18} />
      <TileLayer key="labels" url={LABELS_URL} maxZoom={18} />
    </>
  ) : (
    <TileLayer key="topo" url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={18} />
  )
}

/**
 * Two finger scroll or the mouse wheel moves the map in every direction (up, down,
 * left, right); Ctrl + wheel or a trackpad pinch zooms. Dragging works as usual.
 */
export function WheelPan() {
  const map = useMap()
  useEffect(() => {
    map.scrollWheelZoom.disable()
    const el = map.getContainer()
    let zoomAcc = 0
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault()
        zoomAcc += e.deltaY
        if (Math.abs(zoomAcc) > 40) {
          map.setZoomAround(map.mouseEventToContainerPoint(e as unknown as MouseEvent), map.getZoom() - Math.sign(zoomAcc))
          zoomAcc = 0
        }
        return
      }
      e.preventDefault()
      const scale = e.deltaMode === 1 ? 20 : 1
      // Shift + mouse wheel moves sideways
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
      const dy = e.shiftKey ? 0 : e.deltaY
      map.panBy([dx * scale, dy * scale], { animate: false })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [map])
  return null
}

/** Re-centres the map when its coordinates change (e.g. moving from one tree to another). */
function FollowCenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], map.getZoom())
  }, [map, lat, lng])
  return null
}

export function BaseToggle({ base, onChange }: { base: BaseMap; onChange: (b: BaseMap) => void }) {
  return (
    <div role="group" aria-label="Map style" className="absolute right-3 top-3 z-[500] flex rounded-full bg-white/95 p-1 text-xs font-medium shadow-md">
      {(['map', 'satellite'] as const).map((b) => (
        <button
          key={b}
          type="button"
          aria-pressed={base === b}
          onClick={() => onChange(b)}
          className={`rounded-full px-3 py-1.5 capitalize transition ${base === b ? 'bg-ink text-paper' : 'text-slate-600 hover:text-ink'}`}
        >
          {b}
        </button>
      ))}
    </div>
  )
}

export default function MiniMap({ lat, lng, label, category }: { lat: number; lng: number; label: string; category?: Category }) {
  const color = category ? CATEGORY_COLORS[category] : '#3e5b3a'
  const [base, setBase] = useState<BaseMap>('map')
  return (
    <div className="surface relative h-72 overflow-hidden" role="region" aria-label={`Map showing ${label}`}>
      <BaseToggle base={base} onChange={setBase} />
      <MapContainer center={[lat, lng]} zoom={10} scrollWheelZoom={false} maxBounds={ETHIOPIA_BOUNDS} maxBoundsViscosity={0.8} minZoom={5} className="h-full w-full">
        <BaseLayers base={base} />
        <WheelPan />
        <FollowCenter lat={lat} lng={lng} />
        <CircleMarker center={[lat, lng]} radius={10} pathOptions={{ color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }}>
          <Tooltip>{label}</Tooltip>
        </CircleMarker>
      </MapContainer>
    </div>
  )
}

