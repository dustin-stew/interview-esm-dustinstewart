import type { ReactNode } from "react";
import {
  Layout as RALayout,
  Menu,
  MenuItemLink,
  CheckForApplicationUpdate,
} from "react-admin";
import TimelineIcon from "@mui/icons-material/Timeline";

const CustomMenu = () => (
  <Menu>
    <Menu.DashboardItem />
    <MenuItemLink
      to="/season_analysis"
      primaryText="Season Analysis"
      leftIcon={<TimelineIcon />}
    />
    <Menu.ResourceItem name="races" />
    <Menu.ResourceItem name="drivers" />
    <Menu.ResourceItem name="driver_standings" />
    <Menu.ResourceItem name="circuits" />
    <Menu.ResourceItem name="results" />
    <Menu.ResourceItem name="qualifying" />
    <Menu.ResourceItem name="constructors" />
    <Menu.ResourceItem name="constructor_standings" />
    <Menu.ResourceItem name="constructor_results" />
    <Menu.ResourceItem name="status" />
  </Menu>
);

export const Layout = ({ children }: { children: ReactNode }) => (
  <RALayout menu={CustomMenu}>
    {children}
    <CheckForApplicationUpdate />
  </RALayout>
);
