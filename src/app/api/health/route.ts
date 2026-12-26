export const dynamic = "force-dynamic";
/** Says only that this server answers. It asks no mail server and no other service. */
export const GET = () => Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
