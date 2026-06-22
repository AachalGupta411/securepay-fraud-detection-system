import { useCallback, useMemo, useRef, useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { motion } from 'framer-motion';

// Public TopoJSON served via jsDelivr (countries, ~80kb).
const GEO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const TOOLTIP_W = 196;
const TOOLTIP_H = 112;
const OFFSET = 14;

// Normalisation: the topojson uses official English country names, but our
// dataset uses short names. This map bridges the two so the heatmap colours
// the right shapes.
const COUNTRY_ALIASES = {
  'United States of America': 'United States',
  'Russian Federation': 'Russia',
  'Korea, Dem. People’s Rep. of': 'North Korea',
  "Democratic People's Republic of Korea": 'North Korea',
  "Korea, Dem. People's Rep.": 'North Korea',
  'Dem. Rep. Korea': 'North Korea',
  'United Arab Emirates': 'UAE',
  'United Kingdom of Great Britain and Northern Ireland': 'United Kingdom',
  'United Republic of Tanzania': 'Tanzania',
  Czechia: 'Czech Republic',
};

function aliasName(name) {
  return COUNTRY_ALIASES[name] || name;
}

function colourForCount(count, max) {
  if (!count || !max) return '#1f2a44';
  const intensity = Math.min(1, count / max);
  const r = Math.round(40 + intensity * 215);
  const g = Math.round(20 + (1 - intensity) * 60);
  const b = Math.round(60 + (1 - intensity) * 40);
  return `rgba(${r}, ${g}, ${b}, ${0.35 + intensity * 0.65})`;
}

function pointerInContainer(event, container) {
  const rect = container.getBoundingClientRect();
  const clientX = event.clientX ?? event.nativeEvent?.clientX ?? 0;
  const clientY = event.clientY ?? event.nativeEvent?.clientY ?? 0;
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
    width: rect.width,
    height: rect.height,
  };
}

function clampTooltipPosition(x, y, width, height) {
  let left = x + OFFSET;
  let top = y + OFFSET;

  if (left + TOOLTIP_W > width) left = x - TOOLTIP_W - OFFSET;
  if (top + TOOLTIP_H > height) top = y - TOOLTIP_H - OFFSET;

  left = Math.max(8, Math.min(left, width - TOOLTIP_W - 8));
  top = Math.max(8, Math.min(top, height - TOOLTIP_H - 8));

  return { left, top };
}

export default function WorldFraudMap({ countries = [], onSelect }) {
  const containerRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  const lookup = useMemo(() => {
    const map = new Map();
    countries.forEach((c) => map.set(c.country, c));
    return map;
  }, [countries]);

  const maxFraud = useMemo(
    () => countries.reduce((m, c) => Math.max(m, c.fraud || 0), 1),
    [countries]
  );

  const showTooltip = useCallback((event, country, stat) => {
    const container = containerRef.current;
    if (!container) return;
    const pointer = pointerInContainer(event, container);
    const { left, top } = clampTooltipPosition(pointer.x, pointer.y, pointer.width, pointer.height);
    setTooltip({ left, top, country, stat });
  }, []);

  const moveTooltip = useCallback((event) => {
    const container = containerRef.current;
    if (!container) return;
    const pointer = pointerInContainer(event, container);
    const { left, top } = clampTooltipPosition(pointer.x, pointer.y, pointer.width, pointer.height);
    setTooltip((current) => (current ? { ...current, left, top } : current));
  }, []);

  return (
    <div ref={containerRef} className="relative overflow-visible">
      <ComposableMap
        projectionConfig={{ scale: 145 }}
        width={980}
        height={460}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <ZoomableGroup>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const name = aliasName(geo.properties.name);
                const stat = lookup.get(name);
                const fill = stat ? colourForCount(stat.fraud, maxFraud) : '#1f2a44';
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={(event) => showTooltip(event, name, stat)}
                    onMouseMove={moveTooltip}
                    onMouseLeave={() => setTooltip(null)}
                    onClick={() => onSelect?.(stat || { country: name })}
                    style={{
                      default: {
                        fill,
                        stroke: '#0f172a',
                        strokeWidth: 0.6,
                        outline: 'none',
                        cursor: 'pointer',
                      },
                      hover: {
                        fill: '#f43f5e',
                        stroke: '#fff',
                        strokeWidth: 1,
                        outline: 'none',
                        cursor: 'pointer',
                      },
                      pressed: {
                        fill: '#e11d48',
                        outline: 'none',
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute z-20 min-w-[180px] rounded-xl border border-white/10 bg-[#0a1020]/95 px-3 py-2.5 text-xs text-white shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md"
          style={{ left: tooltip.left, top: tooltip.top }}
        >
          <p className="font-semibold text-white">{tooltip.country}</p>
          {tooltip.stat ? (
            <div className="mt-1.5 space-y-0.5 text-slate-300">
              <p className="text-rose-300">Fraud attempts: {tooltip.stat.fraud}</p>
              <p>Total transactions: {tooltip.stat.total}</p>
              <p>Blocked amount: ₹{Number(tooltip.stat.blocked_amount || 0).toLocaleString('en-IN')}</p>
              <p>Avg risk: {Number(tooltip.stat.avg_risk || 0).toFixed(1)}</p>
            </div>
          ) : (
            <p className="mt-1 text-slate-400">No transactions</p>
          )}
        </motion.div>
      )}
    </div>
  );
}
