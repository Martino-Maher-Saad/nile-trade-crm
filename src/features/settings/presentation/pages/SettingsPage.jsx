import { useState } from "react";
import { Box, Paper, Tab, Tabs } from "@mui/material";
import LookupsManagerTab from "../components/LookupsManagerTab";
import EmployeesManagerTab from "../components/EmployeesManagerTab";
import ExcelImportTab from "../components/ExcelImportTab";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState(0);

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
          value={activeTab}
          onChange={(_, next) => setActiveTab(next)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="إدارة القوائم المساعدة (Lookups)" />
          <Tab label="إدارة الحسابات والموظفين" />
          <Tab label="استيراد طلبات من إكسيل" />
        </Tabs>
      </Paper>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        {activeTab === 0 && <LookupsManagerTab />}
        {activeTab === 1 && <EmployeesManagerTab />}
        {activeTab === 2 && <ExcelImportTab />}
      </Box>
    </Box>
  );
}
