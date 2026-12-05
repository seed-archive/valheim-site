"use client";

import { useQuery } from "@tanstack/react-query";
import NextLink from "@/components/LocaleLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Controller, useForm } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { PageTrail } from "@/components/PageTrail";
import { EXAMPLE_SEED, SEED_MAX, SEED_PATTERN } from "@/lib/world";
import { StripReport } from "@/components/tools/seed/StripReport";
import { useMapClient } from "@/components/valheim/useMapClient";
// The whole of generator.json: the browser decodes every number the generator
// returns for the seed with it (place kinds, measures).
import {
  decodeMeasures,
  decodePlaces,
  type SeedMeasures,
} from "@/lib/valheim/generator";
// The whole of report.json: the rating applies every one of its rules; the
// generator's seed-stats.json and guide-values.json ship whole for ten
// numbers until #116.
import { BIOMES, find, type Found } from "@/lib/valheim/strip";

type SeedForm = { seed: string };

// How good is my seed: the visitor types a seed, the Valheim generator in the
// browser measures that world, and each measure is set against the seed scan.
export function SeedRating() {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  // The seed lives in the address, so a rating can be shared; without one the
  // example seed is filled in and rated at once (the owner, 2026-11-19).
  const seed = useSearchParams().get("seed") ?? EXAMPLE_SEED;
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<SeedForm>({
    defaultValues: { seed },
    mode: "onChange",
  });
  // One worker: a seed is measured once, and no map is drawn here. The worker
  // lives with the page; what it answers lives in the queries below.
  const gen = useMapClient(1);

  // The bosses against the strip first, then the measures, then the deep
  // measures (the vegetation's, seconds later). A seed's answers never change,
  // so each is computed once a visit.
  const strip = useQuery({
    queryKey: ["seed", "strip", seed],
    enabled: gen !== null,
    staleTime: Infinity,
    queryFn: async (): Promise<Found[]> => {
      const places = decodePlaces(
        await gen!.call<Float32Array>("places", [seed, 0]),
      );
      const start = places.find((p) => p.key === "start") ?? { x: 0, y: 0 };
      return BIOMES.map((b) => b.boss).map((k) =>
        find(
          start,
          places.filter((p) => p.key === k),
          k,
        ),
      );
    },
  });
  const measure = (call: string) => async (): Promise<SeedMeasures | null> =>
    decodeMeasures(await gen!.call<Float32Array>(call, [seed]));
  const quick = useQuery({
    queryKey: ["seed", "measure", seed],
    enabled: strip.isSuccess,
    staleTime: Infinity,
    queryFn: measure("measure"),
  });
  const deep = useQuery({
    queryKey: ["seed", "measureDeep", seed],
    enabled: quick.isSuccess,
    staleTime: Infinity,
    queryFn: measure("measure_deep"),
  });

  const rate = handleSubmit(({ seed }) => {
    const text = seed.trim() || EXAMPLE_SEED;
    router.replace(`${pathname}?${new URLSearchParams({ seed: text })}`, {
      scroll: false,
    });
  });

  const current = deep.data ?? quick.data ?? null;

  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="md"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <PageTrail
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            { name: <FormattedMessage id="archive.tools" />, href: "/tools" },
            { name: <FormattedMessage id="archive.seedRating" /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id="pages.seedRating.title" />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage
            id="pages.seedRating.lead"
            values={{
              b: (text) => <b>{text}</b>,
              best: (text) => (
                <Link component={NextLink} href="/tools/best-seeds">
                  {text}
                </Link>
              ),
            }}
          />
        </Typography>
        <Stack
          component="form"
          onSubmit={rate}
          direction="row"
          spacing={1}
          sx={{ my: 3, maxWidth: 420 }}
        >
          <Controller
            name="seed"
            control={control}
            rules={{ maxLength: SEED_MAX, pattern: SEED_PATTERN }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                error={Boolean(fieldState.error)}
                helperText={
                  fieldState.error
                    ? intl.formatMessage({ id: "pages.map.seedRule" })
                    : undefined
                }
                size="small"
                fullWidth
                label={intl.formatMessage({ id: "pages.map.seed" })}
                placeholder={EXAMPLE_SEED}
                slotProps={{
                  htmlInput: { maxLength: SEED_MAX, spellCheck: false },
                  inputLabel: { shrink: true },
                }}
              />
            )}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!isValid}
            sx={{ alignSelf: "flex-start" }}
          >
            <FormattedMessage id="pages.seedRating.rate" />
          </Button>
        </Stack>
        {seed ? (
          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h5" component="h2" gutterBottom>
              <FormattedMessage id="pages.map.report.title" values={{ seed }} />
            </Typography>
            <Typography gutterBottom>
              <FormattedMessage
                id="pages.seedRating.toMap"
                values={{
                  link: (text) => (
                    <Link
                      component={NextLink}
                      href={`/tools/map?${new URLSearchParams({ seed })}`}
                    >
                      {text}
                    </Link>
                  ),
                }}
              />
            </Typography>
            <StripReport
              measures={current}
              complete={deep.isSuccess}
              found={strip.data ?? null}
            />
          </Paper>
        ) : null}
      </Container>
      <ArchiveFooter />
    </>
  );
}
