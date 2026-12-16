import { Tab, Tabs } from "@mui/material";

type Option<T> = {
  label: string;
  value: T;
  id?: string;
  panelId?: string;
};

type SegmentedTabsProps<T> = {
  label: string;
  options: readonly [Option<T>, Option<T>];
  value: T;
  onChange: (value: T) => void;
  fullWidthOnMobile?: boolean;
};

export default function SegmentedTabs<T extends string | number>({
  label,
  options,
  value,
  onChange,
  fullWidthOnMobile = false,
}: SegmentedTabsProps<T>) {
  return (
    <Tabs
      aria-label={label}
      value={value}
      onChange={(_, next: T) => onChange(next)}
      variant="fullWidth"
      sx={{
        position: "relative",
        isolation: "isolate",
        width: fullWidthOnMobile
          ? { xs: "100%", md: "min(100%, 256px)" }
          : "min(100%, 256px)",
        maxWidth: "100%",
        minHeight: 48,
        padding: "4px",
        backgroundColor: "background.default",
        borderRadius: "50px",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 4,
          bottom: 4,
          left: 4,
          width: "calc(50% - 4px)",
          borderRadius: "40px",
          backgroundColor: "background.paper",
          boxShadow: "0px 2px 4px rgba(0,0,0,0.1)",
          transform:
            value === options[1].value ? "translateX(100%)" : "translateX(0)",
          transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
          pointerEvents: "none",
        },
        "& .MuiTabs-indicator": { display: "none" },
        "& .MuiTab-root": {
          zIndex: 1,
          minWidth: 0,
          minHeight: 40,
          flexBasis: "50%",
          fontWeight: 600,
          color: "text.secondary",
          textTransform: "none",
          whiteSpace: "nowrap",
          borderRadius: "40px",
          px: { xs: 1, sm: 2 },
          transition: "color 160ms ease",
          "&.Mui-selected": { color: "primary.main" },
          "&.Mui-focusVisible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: "-2px",
          },
        },
        "@media (prefers-reduced-motion: reduce)": {
          "&::before, & .MuiTab-root": { transition: "none" },
        },
      }}
    >
      {options.map(({ label, value, id, panelId }) => (
        <Tab
          key={value}
          label={label}
          value={value}
          id={id}
          aria-controls={panelId}
        />
      ))}
    </Tabs>
  );
}
