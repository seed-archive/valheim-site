import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

import { serverIntl } from "@/lib/i18n/server";
import subBiomes from "@/lib/valheim/sub-biomes.json";

export interface ISubBiomeTableProps {
  // The boss whose altar the shares are read at, as the Valheim generator
  // names him (`eikthyr`, `theElder`, `bonemass`…).
  boss: keyof typeof subBiomes;
}

// A biome guide's sub-biomes (valheim-site#40): each patch of the biome the
// game turns into something else, what it brings, and the share of seeds whose
// boss altar stands in it (the Valheim generator's `altar.*`, the owner's
// answer of 2026-12-04: the shares of a 100-world sample as they are).
export async function SubBiomeTable({ boss }: ISubBiomeTableProps) {
  const intl = await serverIntl();
  const t = (id: string, values?: Record<string, number>) =>
    intl.format(`pages.subBiomes.${id}`, values);
  const rows = [...subBiomes[boss]].sort((a, b) => Number(b[1]) - Number(a[1]));
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t("head.name")}</TableCell>
            <TableCell>{t("head.what")}</TableCell>
            <TableCell align="right">{t("head.share")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(([key, share]) => (
            <TableRow key={key}>
              <TableCell>{t(`name.${key}`)}</TableCell>
              <TableCell>{t(`what.${key}`)}</TableCell>
              <TableCell align="right">
                {share ? t("share", { n: Number(share) }) : t("never")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
