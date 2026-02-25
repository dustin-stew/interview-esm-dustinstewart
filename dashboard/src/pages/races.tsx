import React, { useState, useEffect } from "react";
import {
  DataTable,
  DateField,
  List,
  NumberField,
  ReferenceField,
  Show,
  TabbedShowLayout,
  TextField,
  UrlField,
  useRecordContext,
  ListContextProvider,
  useList,
} from "react-admin";
import { API_BASE_URL } from "../utils/common";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";

export const RaceList = () => (
  <List>
    <DataTable>
      <DataTable.Col source="id" />
      <DataTable.NumberCol source="year" />
      <DataTable.NumberCol source="round" />
      <DataTable.Col source="circuit_id">
        <ReferenceField source="circuit_id" reference="circuits" />
      </DataTable.Col>
      <DataTable.Col source="name" />
      <DataTable.Col source="date">
        <DateField source="date" />
      </DataTable.Col>
      <DataTable.Col source="time" />
      <DataTable.Col source="url">
        <UrlField source="url" />
      </DataTable.Col>
      <DataTable.Col source="fp1_date" />
      <DataTable.Col source="fp1_time" />
      <DataTable.Col source="fp2_date" />
      <DataTable.Col source="fp2_time" />
      <DataTable.Col source="fp3_date" />
      <DataTable.Col source="fp3_time" />
      <DataTable.Col source="quali_date" />
      <DataTable.Col source="quali_time" />
      <DataTable.Col source="sprint_date" />
      <DataTable.Col source="sprint_time" />
    </DataTable>
  </List>
);

/**
 * Hook to fetch sub-resource data for a race (circuit, drivers, constructors).
 */
const useRaceSubResource = (subPath: string) => {
  const record = useRecordContext();
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!record?.id) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/races/${record.id}/${subPath}`)
      .then((res) => res.json())
      .then((json) => {
        // Normalise: endpoint may return an object (circuit) or array
        setData(Array.isArray(json) ? json : [json]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [record?.id, subPath]);

  return { data, loading };
};

const CircuitTab = () => {
  const { data, loading } = useRaceSubResource("circuit");

  if (loading) return <Typography>Loading...</Typography>;
  if (!data || data.length === 0) return <Typography>No circuit data available.</Typography>;

  const circuit = data[0];
  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="h6" gutterBottom>{circuit.name}</Typography>
      <Typography><strong>Location:</strong> {circuit.location}, {circuit.country}</Typography>
      <Typography><strong>Coordinates:</strong> {circuit.lat}, {circuit.lng}</Typography>
      <Typography><strong>Altitude:</strong> {circuit.alt}m</Typography>
      <Typography>
        <strong>More info:</strong>{" "}
        <a href={circuit.url} target="_blank" rel="noopener noreferrer">{circuit.url}</a>
      </Typography>
    </Box>
  );
};

const DriversTab = () => {
  const { data, loading } = useRaceSubResource("drivers");
  const listContext = useList({ data: data || [], isLoading: loading });

  if (loading) return <Typography>Loading...</Typography>;
  if (!data || data.length === 0) return <Typography>No driver data available.</Typography>;

  return (
    <ListContextProvider value={listContext}>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="position" label="Pos" />
        <DataTable.Col source="forename" label="First Name" />
        <DataTable.Col source="surname" label="Last Name" />
        <DataTable.Col source="code" label="Code" />
        <DataTable.Col source="nationality" />
        <DataTable.Col source="grid" label="Grid" />
        <DataTable.Col source="points" />
        <DataTable.Col source="laps" />
        <DataTable.Col source="time" label="Finish Time" />
        <DataTable.Col source="fastest_lap_time" label="Fastest Lap" />
        <DataTable.Col source="status" />
      </DataTable>
    </ListContextProvider>
  );
};

const ConstructorsTab = () => {
  const { data, loading } = useRaceSubResource("constructors");
  const listContext = useList({ data: data || [], isLoading: loading });

  if (loading) return <Typography>Loading...</Typography>;
  if (!data || data.length === 0) return <Typography>No constructor data available.</Typography>;

  return (
    <ListContextProvider value={listContext}>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="name" label="Constructor" />
        <DataTable.Col source="nationality" />
        <DataTable.Col source="total_points" label="Points" />
        <DataTable.Col source="num_drivers" label="Drivers" />
        <DataTable.Col source="best_finish" label="Best Finish" />
      </DataTable>
    </ListContextProvider>
  );
};

export const RaceShow = () => (
  <Show>
    <TabbedShowLayout>
      <TabbedShowLayout.Tab label="summary">
        <TextField source="id" />
        <NumberField source="year" />
        <NumberField source="round" />
        <ReferenceField source="circuit_id" reference="circuits" />
        <TextField source="name" />
        <DateField source="date" />
        <TextField source="time" />
        <UrlField source="url" />
        <TextField source="fp1_date" />
        <TextField source="fp1_time" />
        <TextField source="fp2_date" />
        <TextField source="fp2_time" />
        <TextField source="fp3_date" />
        <TextField source="fp3_time" />
        <TextField source="quali_date" />
        <TextField source="quali_time" />
        <TextField source="sprint_date" />
        <TextField source="sprint_time" />
      </TabbedShowLayout.Tab>
      <TabbedShowLayout.Tab label="circuit" path="circuit">
        <CircuitTab />
      </TabbedShowLayout.Tab>
      <TabbedShowLayout.Tab label="drivers" path="drivers">
        <DriversTab />
      </TabbedShowLayout.Tab>
      <TabbedShowLayout.Tab label="constructors" path="constructors">
        <ConstructorsTab />
      </TabbedShowLayout.Tab>
    </TabbedShowLayout>
  </Show>
);
