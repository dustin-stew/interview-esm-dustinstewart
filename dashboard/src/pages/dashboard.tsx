import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Title, fetchUtils } from "react-admin";
import { API_BASE_URL } from "../utils/common";

interface DriverStat {
  id: number;
  full_name: string;
  nationality: string;
  number_of_wins?: number;
  number_of_podiums?: number;
  number_of_championships?: number;
}

const cardStyle: React.CSSProperties = {
  background: "var(--color-gray-800)",
  border: "1px solid var(--color-gray-700)",
};

const thStyle: React.CSSProperties = {
  color: "var(--color-gray-300)",
  borderBottom: "1px solid var(--color-gray-700)",
};

const tdStyle: React.CSSProperties = {
  color: "var(--color-gray-200)",
  borderBottom: "1px solid var(--color-gray-700)",
};

const rankStyle: React.CSSProperties = {
  color: "var(--color-blue-500)",
  fontWeight: 700,
};

const mutedStyle: React.CSSProperties = { color: "var(--color-gray-300)" };

function LeaderboardCard({
  title,
  data,
  statKey,
  statLabel,
}: {
  title: string;
  data: DriverStat[] | null;
  statKey: keyof DriverStat;
  statLabel: string;
}) {
  if (!data) {
    return (
      <div className="rounded-xl p-5 animate-pulse" style={cardStyle}>
        <div
          className="h-6 rounded mb-4 w-1/2"
          style={{ background: "var(--color-gray-700)" }}
        />
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="h-4 rounded mb-2"
            style={{ background: "var(--color-gray-700)" }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-xl p-5" style={cardStyle}>
      <h2
        className="text-xl font-semibold mb-4"
        style={{ color: "var(--color-gray-100)" }}
      >
        {title}
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr style={thStyle}>
            <th className="text-left pb-2 pr-3">#</th>
            <th className="text-left pb-2">Driver</th>
            <th className="text-left pb-2">Nat.</th>
            <th className="text-right pb-2">{statLabel}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((driver, i) => (
            <tr key={driver.id} style={tdStyle}>
              <td className="py-2 pr-3" style={rankStyle}>
                {i + 1}
              </td>
              <td className="py-2">
                <Link
                  to={`/drivers/${driver.id}/show`}
                  style={{ color: "var(--color-gray-200)", textDecoration: "none" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-blue-400)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-gray-200)")}
                >
                  {driver.full_name}
                </Link>
              </td>
              <td className="py-2 pr-2" style={mutedStyle}>
                {driver.nationality}
              </td>
              <td className="py-2 text-right font-mono">
                {driver[statKey] as number}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function useLeaderboard(path: string) {
  const [data, setData] = useState<DriverStat[] | null>(null);

  useEffect(() => {
    const url = `${API_BASE_URL}${path}?range=[0,9]`;
    fetchUtils
      .fetchJson(url, {
        method: "GET",
        headers: new Headers({ Accept: "application/json" }),
      })
      .then(({ json }) => setData(json));
  }, [path]);

  return data;
}

export const Dashboard = () => {
  const wins = useLeaderboard("/dashboard/top_drivers_by_wins");
  const podiums = useLeaderboard("/dashboard/top_drivers_by_podiums");
  const championships = useLeaderboard("/dashboard/top_drivers_by_championships");

  return (
    <div
      className="min-h-screen p-6"
      style={{ background: "var(--color-gray-900)" }}
    >
      <Title title="F1 Dashboard" />
      <h1
        className="text-3xl font-bold mb-8"
        style={{ color: "var(--color-gray-100)" }}
      >
        F1 All-Time Leaderboards
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <LeaderboardCard
          title="Race Wins"
          data={wins}
          statKey="number_of_wins"
          statLabel="Wins"
        />
        <LeaderboardCard
          title="Podiums"
          data={podiums}
          statKey="number_of_podiums"
          statLabel="Podiums"
        />
        <LeaderboardCard
          title="Championships"
          data={championships}
          statKey="number_of_championships"
          statLabel="Titles"
        />
      </div>
    </div>
  );
};
