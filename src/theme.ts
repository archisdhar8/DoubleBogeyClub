import { Platform } from "react-native";
export const colors = {
  canvas: "#F1F3EC",
  card: "#FCFDF8",
  forest: "#0B3326",
  forest2: "#176044",
  lime: "#C8F04B",
  limeSoft: "#E9F8B9",
  ink: "#0D1914",
  ink2: "#21332B",
  muted: "#66756D",
  line: "#DCE2D9",
  sand: "#E9EADF",
  danger: "#D65C45",
  coral: "#FF7A5C",
  night: "#071A13",
  blue: "#5E8BFF",
  white: "#FFFFFF",
  success: "#2F7D57",
};
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 12, md: 18, lg: 26, xl: 32, pill: 999 };
export const shadow = Platform.select({
  ios: {
    shadowColor: "#153126",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.11,
    shadowRadius: 24,
  },
  android: { elevation: 4 },
  default: {},
});
