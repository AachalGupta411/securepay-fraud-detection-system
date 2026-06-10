import { useMemo, useState } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { motion } from 'framer-motion';

// Public TopoJSON served via jsDelivr (countries, ~80kb).
const GEO_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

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

export default function WorldFraudMap({ countries = [], onSelect }) {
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

  return (
    <div className="relative">
      <ComposableMap
        projectionConfig={{ scale: 145 }}
        width={980}
        height={460}
        style={{ width: '100%', height: 'auto' }}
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
                    onMouseEnter={(event) =>
                      setTooltip({
                        x: event.clientX,
                        y: event.clientY,
                        country: name,
                        stat,
                      })
                    }
                    onMouseMove={(event) =>
                      setTooltip((current) =>
                        current
                          ? { ...current, x: event.clientX, y: event.clientY }
                          : current
                      )
                    }
                    onMouseLeave={() => setTooltip(null)}
                    onClick={() => onSelect?.(stat || { country: name })}
                    style={{
                      default: {
                        fill,
                        stroke: '#0f172a',
                        strokeWidth: 0.6,
                        outline: 'none',
                      },
                      hover: {
                        fill: '#f43f5e',
                        stroke: '#fff',
                        strokeWidth: 1,
                        outline: 'none',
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="pointer-events-none fixed z-50 rounded-xl bg-slate-900/95 px-3 py-2 text-xs text-white shadow-xl"
          style={{ top: tooltip.y + 12, left: tooltip.x + 12 }}
        >
          <p className="font-semibold">{tooltip.country}</p>
          {tooltip.stat ? (
            <>
              <p className="text-rose-300">Fraud attempts: {tooltip.stat.fraud}</p>
              <p>Total transactions: {tooltip.stat.total}</p>
              <p>Blocked amount: ₹{Number(tooltip.stat.blocked_amount || 0).toLocaleString('en-IN')}</p>
              <p>Avg risk: {Number(tooltip.stat.avg_risk || 0).toFixed(1)}</p>
            </>
          ) : (
            <p className="text-slate-400">No transactions</p>
          )}
        </motion.div>
      )}
    </div>
  );
}
