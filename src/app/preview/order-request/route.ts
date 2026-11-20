import { render } from "@react-email/render";
import { createElement } from "react";
import { OrderRequestEmailPreview } from "@/emails/order-request";

export const dynamic = "force-static";

export async function GET() {
  const html = await render(createElement(OrderRequestEmailPreview));

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
