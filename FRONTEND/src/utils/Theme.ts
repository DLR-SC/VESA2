import { createTheme } from "@mui/material";
import type {} from "@mui/x-data-grid/themeAugmentation";

export default createTheme({
  palette: {
    background: {
      default: "#F0F0F2",
      paper: "#F8F8F9",
    },
    text: {
      primary: "#0C0B0D",
      secondary: "#212122",
      disabled: "#8C8C8C",
    },
    primary: {
      main: "#543CF0",
      light: "#998BF5",
      dark: "#3619EB",
      contrastText: "#F2F2F2",
    },
    secondary: {
      main: "#962FEF",
      light: "#AA57F2",
      dark: "#840EE9",
      contrastText: "#F2F2F2",
    },
    info: {
      main: "#3382EE",
      light: "#5999F1",
      dark: "#0654BE",
      contrastText: "#F2F2F2",
    },
    warning: {
      main: "#FFAD23",
      light: "#FFBD4F",
      dark: "#FF9F00",
      contrastText: "#0C0B0D",
    },
    divider: "#D2D1DB",
  },
  typography: {
    fontFamily: ["Inter", "Arial", "sans-serif"].join(","),
    fontSize: 13,
    h1: {
      fontSize: "16pt",
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: "13pt",
      fontWeight: 600,
    },
    h3: {
      fontSize: "12pt",
      fontWeight: 600,
      lineHeight: 1.15,
    },
    h4: undefined,
    h5: undefined,
    h6: undefined,
    subtitle1: undefined,
    subtitle2: undefined,
    body1: {
      fontSize: "13pt",
      fontWeight: 400,
    },
    body2: {
      fontSize: "12pt",
      fontWeight: 400,
    },
    button: {
      fontSize: "12pt",
      fontWeight: 500,
    },
    caption: {
      fontSize: "10pt",
      fontWeight: 600,
      // monospace Inter font does not exist
    },
    overline: undefined,
  },
  spacing: [0, 4, 8, 12, 26],
  components: {
    MuiDialog: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(5px)",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "10pt",
          textAlign: "justify",
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: "1px solid #D2D1DB",
        },
        cell: {
          borderBottom: "1px solid #D2D1DB",
        },
      },
    },
  },
});
