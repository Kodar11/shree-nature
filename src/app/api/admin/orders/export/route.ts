import { errorResponse } from "@/lib/http";
import { requireAdmin } from "@/lib/auth/guard";
import { exportOrdersCsv, orderListQuery } from "@/lib/services/admin";

export async function GET(request: Request) {
  try {
    await requireAdmin(request.headers);
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = orderListQuery.parse(params);
    const csv = await exportOrdersCsv(query);
    const stamp = new Date().toISOString().slice(0, 10);
    return new Response("﻿" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="shree-nature-orders-${query.mode.toLowerCase()}-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
