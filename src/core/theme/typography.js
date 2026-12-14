const DESKTOP_MQ = "@media (min-width:900px)";

export const getTypography = (lang = "ar") => ({
  fontFamily: lang === "ar" ? "Cairo" : "Inter",
  h4: {
    fontSize: "1.65rem",
    fontWeight: 700,
    lineHeight: 1.4,
    [DESKTOP_MQ]: { fontSize: "1.55rem" },
  },
  h6: {
    fontSize: "1.2rem",
    fontWeight: 700,
    lineHeight: 1.5,
    [DESKTOP_MQ]: { fontSize: "1.15rem" },
  },
  subtitle1: {
    fontSize: "1.05rem",
    fontWeight: 600,
    [DESKTOP_MQ]: { fontSize: "1rem" },
  },
  subtitle2: {
    fontSize: "0.975rem",
    fontWeight: 600,
    [DESKTOP_MQ]: { fontSize: "0.9rem" },
  },
  body1: {
    fontSize: "1rem",
    fontWeight: 400,
    [DESKTOP_MQ]: { fontSize: "0.9375rem" },
  },
  body2: {
    fontSize: "0.9375rem",
    fontWeight: 400,
    [DESKTOP_MQ]: { fontSize: "0.875rem" },
  },
  caption: {
    fontSize: "0.84rem",
    fontWeight: 500,
    [DESKTOP_MQ]: { fontSize: "0.78rem" },
  },
  button: {
    fontSize: "0.9375rem",
    fontWeight: 600,
    textTransform: "none",
    [DESKTOP_MQ]: { fontSize: "0.875rem" },
  },
});
