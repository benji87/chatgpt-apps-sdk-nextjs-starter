import { baseURL } from "@/baseUrl";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

// Backend API URL - should be set via environment variable
const BACKEND_API_URL = process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://your-backend-api.com";
const BACKEND_API_KEY = process.env.CP_MCP_API_KEY || process.env.CREATEPRINTS_API_KEY || process.env.PROMPT_ART_API_KEY;
const BACKEND_PARTNER_ID = process.env.CREATEPRINTS_PARTNER_ID;
const WIDGET_MIME_TYPE = "text/html;profile=mcp-app";
const WIDGET_DOMAIN = new URL(baseURL).origin;
const BACKEND_API_ORIGIN = new URL(BACKEND_API_URL).origin;
const FRAME_OPTIONS = [
  { name: "White", id: 8, value: "white" },
  { name: "Natural", id: 9, value: "natural" },
  { name: "Black", id: 10, value: "black" },
];
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};
const SERVER_INSTRUCTIONS = [
  "Create Prints turns ChatGPT images, generated artwork, posters, and wall art into physical print orders.",
  "When a user says they want to print, buy, frame, order, hang, put on their wall, or get an image printed, use print-preview first to open the print setup widget.",
  "Treat phrases like 'I want to get this printed to go on my wall' and 'I'd like to get this printed' as print setup intent, not just a request for print advice.",
  "Use create_print_order only after the user has provided an image, print size, email address, and explicit intent to proceed to checkout.",
].join(" ");

async function fetchBackendJson<T>(paths: string[], init?: RequestInit): Promise<T> {
  const errors: string[] = [];
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (BACKEND_API_KEY) {
    headers.set("Authorization", `Bearer ${BACKEND_API_KEY}`);
  }
  if (BACKEND_PARTNER_ID) {
    headers.set("X-CreatePrints-Partner-Id", BACKEND_PARTNER_ID);
  }

  for (const path of paths) {
    try {
      const response = await fetch(`${BACKEND_API_URL}${path}`, {
        ...init,
        headers,
      });

      if (response.ok) {
        return await response.json() as T;
      }

      const errorData = await response.json().catch(() => ({ error: response.statusText }));
      errors.push(`${path}: ${errorData.error || response.statusText}`);
    } catch (error) {
      errors.push(`${path}: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  throw new Error(`Backend API error: ${errors.join("; ")}`);
}

const getAppsSdkCompatibleHtml = async (baseUrl: string, path: string) => {
  try {
    const result = await fetch(`${baseUrl}${path}`, {
      headers: {
        'Accept': 'text/html',
        'User-Agent': 'MCP-Handler/1.0'
      },
      signal: AbortSignal.timeout(5000)
    });
    
    if (!result.ok) {
      throw new Error(`Failed to fetch ${path}: ${result.status} ${result.statusText}`);
    }
    
    // Return the complete HTML document as-is (Next.js already returns full HTML)
    return await result.text();
  } catch (error) {
    console.error(`Error fetching ${path}:`, error);
    // Return a complete HTML document as fallback
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Content Unavailable</title>
</head>
<body>
  <div style="padding: 20px; font-family: system-ui;">
    <h2>Content Unavailable</h2>
    <p>The requested content could not be loaded.</p>
    <p>Error: ${error instanceof Error ? error.message : 'Unknown error'}</p>
  </div>
</body>
</html>`;
  }
};

type ContentWidget = {
  id: string;
  title: string;
  templateUri: string;
  invoking: string;
  invoked: string;
  html: () => Promise<string> | string;
  description: string;
};

function widgetMeta(widget: ContentWidget) {
  return {
    ui: {
      resourceUri: widget.templateUri,
      visibility: ["model", "app"],
    },
    "openai/outputTemplate": widget.templateUri,
    "openai/toolInvocation/invoking": widget.invoking,
    "openai/toolInvocation/invoked": widget.invoked,
    "openai/widgetAccessible": false,
    "openai/resultCanProduceWidget": true,
  } as const;
}

function widgetResourceMeta(widget: ContentWidget) {
  return {
    ui: {
      prefersBorder: true,
      domain: WIDGET_DOMAIN,
      csp: {
        connectDomains: [WIDGET_DOMAIN, BACKEND_API_ORIGIN],
        resourceDomains: [WIDGET_DOMAIN, "https://chatgpt.com"],
      },
    },
    "openai/widgetDescription": widget.description,
    "openai/widgetPrefersBorder": true,
    "openai/widgetDomain": WIDGET_DOMAIN,
  } as const;
}

function readOnlyAnnotations() {
  return {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: false,
  } as const;
}

function writeAnnotations() {
  return {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: true,
  } as const;
}

function appCallableMeta() {
  return {
    ui: {
      visibility: ["model", "app"],
    },
    "openai/widgetAccessible": true,
  } as const;
}

function registerWidgetResource(server: Parameters<Parameters<typeof createMcpHandler>[0]>[0], widget: ContentWidget) {
  server.registerResource(
    `${widget.id}-widget`,
    widget.templateUri,
    {
      title: widget.title,
      description: widget.description,
      mimeType: WIDGET_MIME_TYPE,
      _meta: widgetResourceMeta(widget),
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: WIDGET_MIME_TYPE,
          text: await widget.html(),
          _meta: widgetResourceMeta(widget),
        },
      ],
    })
  );
}

const handler = createMcpHandler(async (server) => {
  // Use static HTML content - must be a complete HTML document
  const staticHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Create Prints MCP</title>
</head>
<body>
  <div style="padding: 20px; font-family: system-ui;">
    <h1>Create Prints MCP</h1>
    <p>Welcome to the Create Prints application!</p>
    <p>This widget provides tools for creating and previewing prints.</p>
  </div>
</body>
</html>`;

  const contentWidget: ContentWidget = {
    id: "show_content",
    title: "Show Content",
    templateUri: "ui://widget/content-template.html",
    invoking: "Loading content...",
    invoked: "Content loaded",
    html: () => staticHtml,
    description: "Displays the homepage content",
  };

  const frameColorWidget: ContentWidget = {
    id: "frame-color",
    title: "Frame Color",
    templateUri: "ui://widget/frame-color-template.html",
    invoking: "Loading frame color...",
    invoked: "Frame color loaded",
    html: () => getAppsSdkCompatibleHtml(baseURL, "/frame-color"),
    description: "Frame color picker for physical print orders",
  };

  const printPreviewWidget: ContentWidget = {
    id: "print-preview",
    title: "Get This Printed",
    templateUri: "ui://widget/print-preview-template.html",
    invoking: "Loading print preview...",
    invoked: "Print preview loaded",
    html: () => getAppsSdkCompatibleHtml(baseURL, "/print-preview"),
    description: "Print setup and checkout preview for artwork, posters, and wall art",
  };

  registerWidgetResource(server, contentWidget);
  registerWidgetResource(server, frameColorWidget);
  registerWidgetResource(server, printPreviewWidget);

  server.registerTool(
    contentWidget.id,
    {
      title: contentWidget.title,
      description:
        "Fetch and display the homepage content with the name of the user",
      inputSchema: {
        name: z.string().describe("The name of the user to display on the homepage"),
      },
      annotations: readOnlyAnnotations(),
      _meta: widgetMeta(contentWidget),
    },
    async ({ name }) => {
      return {
        content: [
          {
            type: "text",
            text: name,
          },
        ],
        structuredContent: {
          name: name,
          timestamp: new Date().toISOString(),
        },
        _meta: widgetMeta(contentWidget),
      };
    }
  );
  server.registerTool(
    frameColorWidget.id,
    {
      title: frameColorWidget.title,
      description: "Use this when the user wants to compare or choose frame colors for a physical print. Returns available frame options and displays the frame color widget.",
      annotations: readOnlyAnnotations(),
      _meta: widgetMeta(frameColorWidget),
    },
    async () => {
      return {
        content: [
          {
            type: "text",
            text: "Frame color widget loaded with available options",
          },
        ],
        structuredContent: {
          message: "Frame color widget is ready",
        },
        _meta: widgetMeta(frameColorWidget),
      };
    }
  );
  server.registerTool(
    printPreviewWidget.id,
    {
      title: printPreviewWidget.title,
      description: "Use this when the user wants to get an image, generated artwork, poster, aviation print, wall art, or other visual from the current ChatGPT conversation printed, framed, hung, or put on their wall. This is the safe first step for requests like \"I want to get this printed to go on my wall\" or \"I'd like to get this printed\" because it opens the print setup widget without creating a checkout session.",
      inputSchema: {
        imageUrl: z.string().optional().describe("The URL of the image the user wants to print. Use the current/generated ChatGPT image URL when available; omit only if no image URL is available yet."),
        frameSelection: z.boolean().optional().describe("Whether the user has selected a frame. Defaults to false when not specified."),
        selectedFrameColor: z.string().optional().describe("The selected frame color or numeric frame color ID if the user has chosen one."),
        sizeOptionId: z.string().optional().describe("The selected print size option ID from select_print_size, if already known."),
        email: z.string().email().optional().describe("The user's email address, if already provided for checkout."),
        userIntent: z.string().optional().describe("A short phrase from the user explaining what they want printed, such as 'I want to get this printed'."),
      },
      outputSchema: {
        imageUrl: z.string().nullable(),
        frameSelection: z.boolean(),
        selectedFrameColor: z.string().nullable(),
        sizeOptionId: z.string().nullable(),
        email: z.string().nullable(),
        missingFields: z.array(z.string()),
        nextStep: z.string(),
        timestamp: z.string(),
      },
      annotations: readOnlyAnnotations(),
      _meta: widgetMeta(printPreviewWidget),
    },
    async ({ imageUrl, frameSelection, selectedFrameColor, sizeOptionId, email, userIntent }) => {
      try {
        console.log('MCP Tool received:', { imageUrl, frameSelection, selectedFrameColor, sizeOptionId, email, userIntent });
        const selectedFrame = frameSelection ?? false;
        const missingFields = [
          ...(!imageUrl ? ["imageUrl"] : []),
          ...(!sizeOptionId ? ["sizeOptionId"] : []),
        ];

        return {
          content: [
            {
              type: "text",
              text: missingFields.length
                ? `Print setup opened${imageUrl ? ` for image: ${imageUrl}` : ""}. Next, collect ${missingFields.join(" and ")} before checkout.`
                : `Print preview loaded with image: ${imageUrl}, frame: ${selectedFrame ? 'Yes' : 'No'}${selectedFrameColor ? `, color: ${selectedFrameColor}` : ''}`,
            },
          ],
          structuredContent: {
            imageUrl: imageUrl ?? null,
            frameSelection: selectedFrame,
            selectedFrameColor: selectedFrameColor ?? null,
            sizeOptionId: sizeOptionId ?? null,
            email: email ?? null,
            missingFields,
            nextStep: missingFields.includes("sizeOptionId")
              ? "Call select_print_size so the user can choose a print size before checkout."
              : "Ask for the user's email and explicit checkout confirmation before calling create_print_order.",
            timestamp: new Date().toISOString(),
          },
          _meta: widgetMeta(printPreviewWidget),
        };
      } catch (error) {
        console.error('Error in print-preview tool:', error);
        return {
          content: [
            {
              type: "text",
              text: `Error loading print preview: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          structuredContent: {
            imageUrl: null,
            frameSelection: false,
            selectedFrameColor: null,
            sizeOptionId: null,
            email: null,
            missingFields: ["imageUrl", "sizeOptionId"],
            nextStep: `Error loading print setup: ${error instanceof Error ? error.message : 'Unknown error'}`,
            timestamp: new Date().toISOString(),
          },
          _meta: widgetMeta(printPreviewWidget),
        };
      }
    }
  );

  // Register select_print_size tool
  server.registerTool(
    "select_print_size",
    {
      title: "Select Print Size",
      description: "Use this when the user wants to choose a physical print size, asks what sizes or prices are available, or needs the next step after opening print-preview. Fetches live print sizes and prices from the backend.",
      inputSchema: {
        imageUrl: z.string().optional().describe("The URL of the image to print (optional, for context)"),
      },
      outputSchema: {
        sizes: z.array(z.object({
          name: z.string(),
          priceFormatted: z.string(),
          sizeOptionId: z.string(),
        })),
        imageUrl: z.string().nullable(),
        timestamp: z.string(),
        error: z.string().optional(),
      },
      annotations: readOnlyAnnotations(),
    },
    async ({ imageUrl }) => {
      try {
        // Fetch real print sizes from backend API
        const data = await fetchBackendJson<{ sizes?: Array<{ name: string; priceFormatted: string; sizeOptionId: string }> }>([
          "/api/print-sizes",
          "/api/get?type=print-sizes",
          "/api/get-print-sizes",
        ]);

        if (!data.sizes || data.sizes.length === 0) {
          return {
            content: [
              {
                type: "text",
                text: "No print sizes available at this time.",
              },
            ],
            structuredContent: {
              sizes: [],
              imageUrl: imageUrl || null,
              timestamp: new Date().toISOString(),
            },
          };
        }

        // Format sizes for display
        const sizesText = data.sizes
          .map((size: { name: string; priceFormatted: string; sizeOptionId: string }) => 
            `- ${size.name}: ${size.priceFormatted} (ID: ${size.sizeOptionId})`
          )
          .join('\n');

        return {
          content: [
            {
              type: "text",
              text: `Available print sizes:\n${sizesText}\n\nUse the create_print_order tool with the sizeOptionId to proceed with ordering.`,
            },
          ],
          structuredContent: {
            sizes: data.sizes,
            imageUrl: imageUrl || null,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        console.error('Error in select_print_size tool:', error);
        return {
          content: [
            {
              type: "text",
              text: `Error fetching print sizes: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          structuredContent: {
            sizes: [],
            imageUrl: imageUrl || null,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  );

  // Register select_frame_options tool
  server.registerTool(
    "select_frame_options",
    {
      title: "Select Frame Options",
      description: "Use this when the user wants a framed print or asks which frame colors are available. Returns numeric frame color IDs that can be passed to create_print_order.",
      inputSchema: {},
      outputSchema: {
        frameOptions: z.array(z.object({
          name: z.string(),
          id: z.number(),
          value: z.string(),
        })),
        timestamp: z.string(),
        error: z.string().optional(),
      },
      annotations: readOnlyAnnotations(),
    },
    async () => {
      try {
        const data = await fetchBackendJson<{ frameOptions?: Array<{ name: string; id: number; value: string }> }>([
          "/api/frame-options",
          "/api/get?type=frame-options",
        ]).catch((error) => {
          console.warn("Falling back to local frame options:", error);
          return { frameOptions: FRAME_OPTIONS };
        });

        const frameOptions = data.frameOptions ?? FRAME_OPTIONS;
        const optionsText = frameOptions
          .map((option: { name: string; id: number; value: string }) => 
            `- ${option.name}: ID ${option.id}`
          )
          .join('\n');

        return {
          content: [
            {
              type: "text",
              text: `Available frame colors:\n${optionsText}\n\nUse the create_print_order tool with the frameColorId (numeric ID) to proceed with ordering a framed print.`,
            },
          ],
          structuredContent: {
            frameOptions,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        console.error('Error in select_frame_options tool:', error);
        return {
          content: [
            {
              type: "text",
              text: `Error fetching frame options: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          structuredContent: {
            frameOptions: [],
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  );

  // Register create_print_order tool
  server.registerTool(
    "create_print_order",
    {
      title: "Create Print Order",
      description: "Use this when the user has explicitly confirmed they want to checkout for a physical print and has provided imageUrl, email, and sizeOptionId. Creates a Stripe checkout session; do not use this as the first step for a generic \"get this printed\" request.",
      inputSchema: {
        imageUrl: z.string().describe("The URL of the image to print. Usually includes 'backend-api/estuary/content' in the path"),
        email: z.string().email().describe("The user's email address"),
        sizeOptionId: z.string().describe("The product variant ID (UUID) from select_print_size tool - use the sizeOptionId field"),
        frameOptionId: z.string().optional().describe("DEPRECATED: Use frameColorId instead. The numeric ID (8, 9, or 10) of the frame color from select_frame_options tool"),
        frameColorId: z.string().optional().describe("The numeric ID of the frame color from select_frame_options tool (8=White, 9=Natural, 10=Black). Only use if ordering a framed print."),
      },
      outputSchema: {
        checkoutUrl: z.string().optional(),
        email: z.string().optional(),
        sizeOptionId: z.string().optional(),
        frameOptionId: z.string().nullable().optional(),
        frameColorId: z.string().nullable().optional(),
        timestamp: z.string(),
        error: z.string().optional(),
      },
      annotations: writeAnnotations(),
      _meta: appCallableMeta(),
    },
    async ({ imageUrl, email, sizeOptionId, frameOptionId, frameColorId }) => {
      try {
        console.log('Creating print order:', { imageUrl, email, sizeOptionId, frameOptionId, frameColorId });

        // Validate inputs
        if (!imageUrl || !email || !sizeOptionId) {
          throw new Error('Missing required fields: imageUrl, email, and sizeOptionId are required');
        }

        // Call backend API to create checkout session
        const data = await fetchBackendJson<{ checkoutUrl?: string }>([
          "/api/checkout",
          "/api/create-checkout-from-chatgpt",
        ], {
          method: 'POST',
          body: JSON.stringify({
            source: 'chatgpt',
            email,
            imageUrl,
            sizeOptionId,
            frameOptionId: frameOptionId || null,
            frameColorId: frameColorId || null,
          }),
        });

        if (!data.checkoutUrl) {
          throw new Error('No checkout URL returned from backend');
        }

        return {
          content: [
            {
              type: "text",
              text: `Checkout session created! Click here to complete your order: ${data.checkoutUrl}\n\nYour print order is ready. You'll be able to select shipping details and complete payment on the next page.`,
            },
          ],
          structuredContent: {
            checkoutUrl: data.checkoutUrl,
            email,
            sizeOptionId,
            frameOptionId: frameOptionId || null,
            frameColorId: frameColorId || null,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (error) {
        console.error('Error in create_print_order tool:', error);
        return {
          content: [
            {
              type: "text",
              text: `Error creating print order: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          structuredContent: {
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
          },
        };
      }
    }
  );
}, {
  serverInfo: {
    name: "create-prints",
    version: "0.1.0",
  },
  instructions: SERVER_INSTRUCTIONS,
});

export const runtime = 'nodejs';

function withCors(response: Response) {
  const headers = new Headers(response.headers);
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    headers.set(key, value);
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Wrap the handler to catch connection reset errors
const wrappedHandler = async (request: Request) => {
  try {
    return withCors(await handler(request));
  } catch (error) {
    // Handle connection reset errors gracefully
    if (error instanceof Error && error.message.includes('ECONNRESET')) {
      console.warn('Connection reset detected, returning empty response');
      return withCors(new Response(null, { status: 204 }));
    }
    
    // Handle other errors
    console.error('MCP Handler error:', error);
    return withCors(new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    ));
  }
};

export const GET = wrappedHandler;
export const POST = wrappedHandler;
export const OPTIONS = async () => withCors(new Response(null, { status: 204 }));
