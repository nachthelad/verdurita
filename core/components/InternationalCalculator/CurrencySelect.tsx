import { useRef, useState } from "react";
import { Box, Select, MenuItem } from "@mui/material";

export default function CurrencySelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{
    above: boolean;
    height: number;
    width: number;
  } | null>(null);
  const above = position?.above;
  const corners = above ? "0 0 12px 12px" : "12px 12px 0 0";
  return (
    <Box ref={ref}>
      <Select
        fullWidth
        size="small"
        value={value}
        inputProps={{ "aria-label": label }}
        onChange={(event) => onChange(event.target.value)}
        onOpen={() => {
          const rect = ref.current!.getBoundingClientRect();
          const below = window.innerHeight - rect.bottom - 18,
            top = rect.top - 18;
          const above = below < 240 && top > below;
          setPosition({
            above,
            height: Math.min(260, above ? top : below),
            width: rect.width,
          });
        }}
        onClose={() => setPosition(null)}
        sx={{
          fontSize: 15,
          borderRadius: position ? corners : "12px",
          "&.Mui-focused fieldset.MuiOutlinedInput-notchedOutline": {
            borderWidth: 1,
          },
          "& .MuiSelect-select": { py: 1.4 },
        }}
        MenuProps={{
          variant: "menu",
          transitionDuration: 0,
          anchorOrigin: {
            vertical: above ? "top" : "bottom",
            horizontal: "left",
          },
          transformOrigin: {
            vertical: above ? "bottom" : "top",
            horizontal: "left",
          },
          PaperProps: {
            sx: {
              width: position?.width,
              maxHeight: position?.height,
              border: "1px solid",
              borderColor: "primary.main",
              borderRadius: above ? "12px 12px 0 0" : "0 0 12px 12px",
              mt: above ? "1px" : "-1px",
              boxShadow: "0 8px 20px #003d311a",
              backgroundImage: "none",
              "& .MuiMenuItem-root": {
                fontSize: 14,
                minHeight: 40,
                whiteSpace: "normal",
              },
              "& .MuiMenuItem-root.Mui-selected,& .MuiMenuItem-root.Mui-selected:hover":
                { bgcolor: "#ffcb39", color: "#003d31", fontWeight: 700 },
              "& .MuiMenuItem-root:hover,& .MuiMenuItem-root.Mui-focusVisible":
                { bgcolor: "primary.main", color: "primary.contrastText" },
            },
          },
          MenuListProps: { disablePadding: true },
        }}
      >
        {options.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
}
