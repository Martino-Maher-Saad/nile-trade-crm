import { Dialog } from "@mui/material";
import { useIsMobile } from "../hooks/useIsMobile";

export default function ResponsiveDialog({ children, ...props }) {
  const isMobile = useIsMobile();
  return (
    <Dialog fullScreen={isMobile} {...props}>
      {children}
    </Dialog>
  );
}
