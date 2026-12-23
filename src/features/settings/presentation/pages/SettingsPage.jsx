import { useMemo, useState } from "react";
import { Box, Paper, Tab, Tabs } from "@mui/material";
import { useAuth } from "../../../auth/context/AuthContext";
import LookupsManagerTab from "../components/LookupsManagerTab";
import EmployeesManagerTab from "../components/EmployeesManagerTab";
import ExcelImportTab from "../components/ExcelImportTab";

export default function SettingsPage() {
  const { user } = useAuth();
  const isAdmin = user?.roleCode === "admin";
  const [activeTab, setActiveTab] = useState(0);

  const tabs = useMemo(() => {
    const list = [
      { label: "إدارة القوائم المساعدة (Lookups)", content: <LookupsManagerTab /> },
    ];
    if (isAdmin) {
      list.push(
        { label: "إدارة الحسابات والموظفين", content: <EmployeesManagerTab /> },
        { label: "استيراد طلبات من إكسيل", content: <ExcelImportTab /> },
      );
    }
    return list;
  }, [isAdmin]);

  const safeTabIndex = activeTab < tabs.length ? activeTab : 0;

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          px: 2,
        }}
      >
        <Tabs
          value={safeTabIndex}
          onChange={(_, next) => setActiveTab(next)}
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map((tab) => (
            <Tab key={tab.label} label={tab.label} />
          ))}
        </Tabs>
      </Paper>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        {tabs[safeTabIndex]?.content}
      </Box>
    </Box>
  );
}
