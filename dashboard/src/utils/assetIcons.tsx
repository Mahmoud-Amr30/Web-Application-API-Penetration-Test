import type { ComponentType } from "react";
import { IconServer, IconContainer, IconGlobe, IconDatabase, IconNetwork, IconStorage, IconCloud } from "../components/icons";

/** Icon lookup per asset type, kept out of component files for fast refresh. */
export const ASSET_TYPE_ICONS: Record<string, ComponentType<{ size?: number }>> = {
  Server: IconServer,
  Container: IconContainer,
  "Web Application": IconGlobe,
  Database: IconDatabase,
  "Network Device": IconNetwork,
  Storage: IconStorage,
  "SaaS Integration": IconCloud,
  "Container Platform": IconContainer,
};
