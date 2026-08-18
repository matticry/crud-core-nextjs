// src/app/api/docs/route.ts
import { NextResponse } from "next/server";
import { swaggerDocs } from "@/shared/http/api-response-swagger";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format");

  if (format === "json") {
    return NextResponse.json(swaggerDocs);
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Backload API - Swagger UI</title>
        <link rel="stylesheet" type="text/css"
              href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui.min.css" />
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.18.2/swagger-ui-bundle.min.js"
                crossorigin="anonymous"></script>
        <script>
          window.onload = () => {
            const ui = SwaggerUIBundle({
              url: "/api/docs?format=json",
              domId: "#swagger-ui",
              deepLinking: true,
              presets: [SwaggerUIBundle.presets.apis],
              layout: "StandaloneLayout",
            });
          };
        </script>
      </body>
    </html>
  `;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html" },
  });
}