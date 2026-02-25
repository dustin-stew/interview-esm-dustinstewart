import React, { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import { Title, fetchUtils } from "react-admin";
import { API_BASE_URL } from "../utils/common";

interface RaceResult {
  race_id: number;
  round: number;
  race_name: string;
  driver_id: number;
  full_name: string;
  position_order: number;
  constructor_id: number;
  constructor_name: string;
  qualifying_position: number | null;
}

interface Season {
  year: number;
}

// base score inverted from position (higher = better)
function baseScore(result: RaceResult, totalDrivers: number): number {
  return totalDrivers - result.position_order + 1;
}

// teammate weight: 1% boost per position finished ahead of each teammate
function teammateMultiplier(result: RaceResult, allResultsThisRace: RaceResult[]): number {
  const teammates = allResultsThisRace.filter(
    (r) => r.constructor_id === result.constructor_id && r.driver_id !== result.driver_id
  );
  if (teammates.length === 0) return 1;
  const aheadCount = teammates.filter((t) => t.position_order > result.position_order).length;
  return 1 + 0.01 * aheadCount;
}

// quali weight: 3% boost per position gained vs qualifying grid
function qualiMultiplier(result: RaceResult): number {
  if (result.qualifying_position == null) return 1;
  const gained = result.qualifying_position - result.position_order;
  return 1 + 0.03 * gained;
}

function computeScore(
  result: RaceResult,
  allResultsThisRace: RaceResult[],
  useTeammate: boolean,
  useQuali: boolean
): number {
  const total = allResultsThisRace.length;
  const score = baseScore(result, total);
  const tm = useTeammate ? teammateMultiplier(result, allResultsThisRace) : 1;
  const qm = useQuali ? qualiMultiplier(result) : 1;
  return score * tm * qm;
}

const inputStyle: React.CSSProperties = {
  background: "var(--color-gray-800)",
  border: "1px solid var(--color-gray-700)",
  color: "var(--color-gray-100)",
  borderRadius: "0.375rem",
  padding: "0.375rem 0.75rem",
  fontSize: "0.875rem",
};

export const SeasonAnalysis = () => {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [rawData, setRawData] = useState<RaceResult[]>([]);
  const [weighted, setWeighted] = useState(false);
  const [qualiWeighted, setQualiWeighted] = useState(false);
  const [selectedTeams, setSelectedTeams] = useState<Set<number>>(new Set());

  // fetch available seasons
  useEffect(() => {
    fetchUtils
      .fetchJson(`${API_BASE_URL}/season_analysis/seasons`, {
        method: "GET",
        headers: new Headers({ Accept: "application/json" }),
      })
      .then(({ json }) => {
        setSeasons(json);
        if (json.length > 0) setSelectedYear(json[0].year);
      });
  }, []);

  // fetch season data on year change
  useEffect(() => {
    if (selectedYear === null) return;
    setRawData([]);
    setSelectedTeams(new Set());
    fetchUtils
      .fetchJson(`${API_BASE_URL}/season_analysis/${selectedYear}`, {
        method: "GET",
        headers: new Headers({ Accept: "application/json" }),
      })
      .then(({ json }) => {
        setRawData(json);
        // default: ferrari and mercedes only
        const defaultTeams = new Set<number>(
          (json as RaceResult[])
            .filter((r) =>
              r.constructor_name === "Ferrari" || r.constructor_name === "Mercedes"
            )
            .map((r) => r.constructor_id)
        );
        setSelectedTeams(defaultTeams);
      });
  }, [selectedYear]);

  // unique constructors from raw data, sorted alphabetically
  const constructors = useMemo(() => {
    const map = new Map<number, string>();
    rawData.forEach((r) => {
      if (!map.has(r.constructor_id)) map.set(r.constructor_id, r.constructor_name);
    });
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rawData]);

  const toggleTeam = (id: number) => {
    setSelectedTeams((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedTeams.size === constructors.length) {
      setSelectedTeams(new Set());
    } else {
      setSelectedTeams(new Set(constructors.map((c) => c.id)));
    }
  };

  // group raw data by race_id for teammate lookup
  const raceMap = useMemo(() => {
    const map = new Map<number, RaceResult[]>();
    rawData.forEach((r) => {
      if (!map.has(r.race_id)) map.set(r.race_id, []);
      map.get(r.race_id)!.push(r);
    });
    return map;
  }, [rawData]);

  // group by driver, filtered to selected teams only
  const driverMap = useMemo(() => {
    const map = new Map<number, { name: string; results: RaceResult[] }>();
    rawData
      .filter((r) => selectedTeams.has(r.constructor_id))
      .forEach((r) => {
        if (!map.has(r.driver_id))
          map.set(r.driver_id, { name: r.full_name, results: [] });
        map.get(r.driver_id)!.results.push(r);
      });
    return map;
  }, [rawData, selectedTeams]);

  // sorted unique rounds for x-axis ticks
  const raceTicks = useMemo(() => {
    const seen = new Map<number, string>();
    rawData.forEach((r) => {
      if (!seen.has(r.round)) seen.set(r.round, `R${r.round}`);
    });
    return Array.from(seen.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([round, label]) => ({ round, label }));
  }, [rawData]);

  const anyWeighted = weighted || qualiWeighted;

  // build plotly traces using numeric x so ordering is always correct
  const traces = useMemo(() => {
    return Array.from(driverMap.values()).map(({ name, results }) => {
      const sorted = [...results].sort((a, b) => a.round - b.round);
      return {
        x: sorted.map((r) => r.round),
        y: sorted.map((r) =>
          anyWeighted
            ? computeScore(r, raceMap.get(r.race_id) ?? [], weighted, qualiWeighted)
            : r.position_order
        ),
        type: "scatter" as const,
        mode: "lines+markers" as const,
        name,
        connectgaps: false,
      };
    });
  }, [driverMap, raceMap, weighted, qualiWeighted, anyWeighted]);

  const layout = {
    paper_bgcolor: "#0c1e3d",
    plot_bgcolor: "#0c1e3d",
    font: { color: "#d4e4f5", size: 11 },
    xaxis: {
      title: { text: "Race" },
      gridcolor: "#122a52",
      tickangle: -45,
      tickmode: "array" as const,
      tickvals: raceTicks.map((t) => t.round),
      ticktext: raceTicks.map((t) => t.label),
    },
    yaxis: {
      title: {
        text: anyWeighted
          ? "Weighted Score (higher = better)"
          : "Finishing Position (lower = better)",
      },
      autorange: anyWeighted ? true : "reversed",
      gridcolor: "#122a52",
    },
    legend: { bgcolor: "transparent", font: { size: 10 } },
    margin: { t: 30, b: 100, l: 70, r: 20 },
  };

  const allSelected = selectedTeams.size === constructors.length;

  return (
    <div
      className="min-h-screen p-6"
      style={{ background: "var(--color-gray-900)" }}
    >
      <Title title="Season Analysis" />
      <h1
        className="text-3xl font-bold mb-6"
        style={{ color: "var(--color-gray-100)" }}
      >
        Season Analysis
      </h1>

      {/* top controls row */}
      <div className="flex items-center gap-6 mb-5">
        <div className="flex items-center gap-2">
          <label className="text-sm" style={{ color: "var(--color-gray-300)" }}>
            Season
          </label>
          <select
            style={inputStyle}
            value={selectedYear ?? ""}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {seasons.map((s) => (
              <option key={s.year} value={s.year}>
                {s.year}
              </option>
            ))}
          </select>
        </div>

        <label
          className="flex items-center gap-2 text-sm cursor-pointer"
          style={{ color: "var(--color-gray-300)" }}
        >
          <input
            type="checkbox"
            checked={weighted}
            onChange={(e) => setWeighted(e.target.checked)}
            className="cursor-pointer"
          />
          Weight by teammate performance
        </label>

        <label
          className="flex items-center gap-2 text-sm cursor-pointer"
          style={{ color: "var(--color-gray-300)" }}
        >
          <input
            type="checkbox"
            checked={qualiWeighted}
            onChange={(e) => setQualiWeighted(e.target.checked)}
            className="cursor-pointer"
          />
          Weight by quali vs finish
        </label>
      </div>

      {/* team checklist */}
      {constructors.length > 0 && (
        <div
          className="rounded-xl p-4 mb-5"
          style={{
            background: "var(--color-gray-800)",
            border: "1px solid var(--color-gray-700)",
          }}
        >
          <div className="flex items-center gap-3 mb-3">
            <span
              className="text-sm font-semibold"
              style={{ color: "var(--color-gray-200)" }}
            >
              Teams
            </span>
            <button
              onClick={toggleAll}
              className="text-xs px-2 py-0.5 rounded"
              style={{
                background: "var(--color-gray-700)",
                color: "var(--color-gray-300)",
                border: "1px solid var(--color-gray-600)",
                cursor: "pointer",
              }}
            >
              {allSelected ? "Deselect all" : "Select all"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {constructors.map((c) => {
              const active = selectedTeams.has(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleTeam(c.id)}
                  className="text-xs px-3 py-1 rounded-full"
                  style={{
                    background: active
                      ? "var(--color-blue-500)"
                      : "var(--color-gray-700)",
                    color: active ? "#fff" : "var(--color-gray-300)",
                    border: `1px solid ${active ? "var(--color-blue-400)" : "var(--color-gray-600)"}`,
                    cursor: "pointer",
                  }}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* chart */}
      {rawData.length > 0 ? (
        <div
          className="rounded-xl p-4"
          style={{
            background: "var(--color-gray-800)",
            border: "1px solid var(--color-gray-700)",
          }}
        >
          {traces.length > 0 ? (
            <Plot
              data={traces}
              layout={layout}
              useResizeHandler
              style={{ width: "100%", height: "600px" }}
              config={{ displayModeBar: false }}
            />
          ) : (
            <p
              className="text-center py-16 text-sm"
              style={{ color: "var(--color-gray-400)" }}
            >
              Select at least one team to display data.
            </p>
          )}
        </div>
      ) : (
        <div
          className="rounded-xl p-10 text-center"
          style={{
            background: "var(--color-gray-800)",
            border: "1px solid var(--color-gray-700)",
            color: "var(--color-gray-400)",
          }}
        >
          {selectedYear ? "Loading..." : "Select a season"}
        </div>
      )}
    </div>
  );
};
