import TableCell from "@mui/material/TableCell";
import { styled } from "@mui/material/styles";

// A step's own cells ("4 → 5", the count of copies): never broken across
// lines on a narrow screen; the tries beside them wrap instead.
export const StepCell = styled(TableCell)({
  whiteSpace: "nowrap",
  verticalAlign: "top",
});
