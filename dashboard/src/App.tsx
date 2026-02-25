import { Admin, Resource, ListGuesser, ShowGuesser, CustomRoutes, defaultDarkTheme } from "react-admin";
import { deepmerge } from "@mui/utils";
import { Route } from "react-router-dom";
import TimelineIcon from "@mui/icons-material/Timeline";
import { SeasonAnalysis } from "./pages/season_analysis";

import PersonIcon from "@mui/icons-material/Person";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import SportsScoreIcon from "@mui/icons-material/SportsScore";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import RouteIcon from "@mui/icons-material/Route";
import EmojiFlagsIcon from "@mui/icons-material/EmojiFlags";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import Groups3Icon from "@mui/icons-material/Groups3";
import Filter1Icon from "@mui/icons-material/Filter1";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { Dashboard } from "./pages/dashboard";
import { Layout } from "./Layout";

import { authProvider } from "./authProvider";
import { dataProvider } from "./dataProvider";

import { RaceList, RaceShow } from "./pages/races";
import { DriverList, DriverShow, DriverCreate, DriverEdit } from "./pages/drivers";

// dark theme matching our css var palette
const darkTheme = deepmerge(defaultDarkTheme, {
  palette: {
    background: {
      default: "#081428",
      paper: "#0c1e3d",
    },
    primary: {
      main: "#3b8bff",
    },
  },
});

export const App = () => (
  <Admin
    layout={Layout}
    dashboard={Dashboard}
    dataProvider={dataProvider}
    authProvider={authProvider}
    theme={darkTheme}
  >
    <CustomRoutes>
      <Route path="/season_analysis" element={<SeasonAnalysis />} />
    </CustomRoutes>
    <Resource
      icon={EmojiFlagsIcon}
      name="races"
      list={RaceList}
      show={RaceShow}
    />
    <Resource
      icon={PersonIcon}
      name="drivers"
      list={DriverList}
      show={DriverShow}
      create={DriverCreate}
      edit={DriverEdit}
    />
    <Resource
      icon={Filter1Icon}
      name="driver_standings"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={RouteIcon}
      name="circuits"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={EmojiEventsIcon}
      name="results"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={SportsScoreIcon}
      name="qualifying"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={DirectionsCarIcon}
      name="constructors"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={FormatListNumberedIcon}
      name="constructor_standings"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={Groups3Icon}
      name="constructor_results"
      list={ListGuesser}
      show={ShowGuesser}
    />
    <Resource
      icon={CheckBoxIcon}
      name="status"
      list={ListGuesser}
      show={ShowGuesser}
    />
  </Admin>
);
