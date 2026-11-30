import { NextResponse } from "next/server";
import { getWorldBankDatasetDefinition, loadWorldBankDatasetFromApi } from "@/lib/thematic/world-bank-datasets";

export const runtime = "nodejs";
export const revalidate = 86_400;
export const maxDuration = 30;

type RouteContext = { params: Promise<{ datasetId: string }> };

/** Public read-only proxy for the selected World Bank indicator. */
export async function GET(_request: Request, context: RouteContext) {
  const { datasetId } = await context.params;
  if (!getWorldBankDatasetDefinition(datasetId)) {
    return NextResponse.json({ error: "This World Bank dataset is not available." }, { status: 404 });
  }

  try {
    const dataset = await loadWorldBankDatasetFromApi(datasetId, AbortSignal.timeout(25_000));
    return NextResponse.json(dataset, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "World Bank data could not be reached.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
