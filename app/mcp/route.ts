import { baseURL } from "@/baseUrl";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const getAppsSdkCompatibleHtml = async (baseUrl: string, path: string) => {
  try {
    const result = await fetch(`${baseUrl}${path}`, {
      headers: {
        'Accept': 'text/html',
        'User-Agent': 'MCP-Handler/1.0'
      },
      // Add timeout to prevent hanging requests
      signal: AbortSignal.timeout(5000)
    });
    
    if (!result.ok) {
      throw new Error(`Failed to fetch ${path}: ${result.status} ${result.statusText}`);
    }
    
  return await result.text();
  } catch (error) {
    console.error(`Error fetching ${path}:`, error);
    // Return a fallback HTML structure if fetch fails
    return `
      <div style="padding: 20px; font-family: system-ui;">
        <h2>Content Unavailable</h2>
        <p>The requested content could not be loaded.</p>
        <p>Error: ${error instanceof Error ? error.message : 'Unknown error'}</p>
      </div>
    `;
  }
};

type ContentWidget = {
  id: string;
  title: string;
  templateUri: string;
  invoking: string;
  invoked: string;
  html: string;
  description: string;
  widgetDomain: string;
};

function widgetMeta(widget: ContentWidget) {
  return {
    "openai/outputTemplate": widget.templateUri,
    "openai/toolInvocation/invoking": widget.invoking,
    "openai/toolInvocation/invoked": widget.invoked,
    "openai/widgetAccessible": false,
    "openai/resultCanProduceWidget": true,
  } as const;
}

const handler = createMcpHandler(async (server) => {
  // Use static HTML content instead of fetching from self to prevent infinite loops
  const staticHtml = `
    <div style="padding: 20px; font-family: system-ui;">
      <h1>Create Prints MCP</h1>
      <p>Welcome to the Create Prints application!</p>
      <p>This widget provides tools for creating and previewing prints.</p>
    </div>
  `;

  const contentWidget: ContentWidget = {
    id: "show_content",
    title: "Show Content",
    templateUri: "ui://widget/content-template.html",
    invoking: "Loading content...",
    invoked: "Content loaded",
    html: staticHtml,
    description: "Displays the homepage content",
    widgetDomain: "https://nextjs.org/docs",
  };

  // For frame-color and print-preview, we'll fetch them but with better error handling
  let frameColorHtml: string;
  let printPreviewHtml: string;

  try {
    frameColorHtml = await getAppsSdkCompatibleHtml(baseURL, "/frame-color");
  } catch (error) {
    console.error("Failed to fetch frame-color HTML:", error);
    frameColorHtml = `
      <div style="padding: 20px; font-family: system-ui;">
        <h2>Frame Color Widget</h2>
        <p>Frame color selection widget is loading...</p>
      </div>
    `;
  }

  try {
    printPreviewHtml = await getAppsSdkCompatibleHtml(baseURL, "/print-preview");
  } catch (error) {
    console.error("Failed to fetch print-preview HTML:", error);
    printPreviewHtml = `
      <div style="padding: 20px; font-family: system-ui;">
        <h2>Print Preview Widget</h2>
        <p>Print preview widget is loading...</p>
      </div>
    `;
  }

  const frameColorWidget: ContentWidget = {
    id: "frame-color",
    title: "Frame Color",
    templateUri: "ui://widget/frame-color-template.html",
    invoking: "Loading frame color...",
    invoked: "Frame color loaded",
    html: frameColorHtml,
    description: "Displays the frame color widget",
    widgetDomain: "https://nextjs.org/docs",
  };

  const printPreviewWidget: ContentWidget = {
    id: "print-preview",
    title: "Print Preview",
    templateUri: "ui://widget/print-preview-template.html",
    invoking: "Loading print preview...",
    invoked: "Print preview loaded",
    html: printPreviewHtml,
    description: "Displays the print preview widget",
    widgetDomain: "https://nextjs.org/docs",
  };
  server.registerResource(
    "content-widget",
    contentWidget.templateUri,
    {
      title: contentWidget.title,
      description: contentWidget.description,
      mimeType: "text/html+skybridge",
      _meta: {
        "openai/widgetDescription": contentWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/html+skybridge",
          text: `<html>${contentWidget.html}</html>`,
          _meta: {
            "openai/widgetDescription": contentWidget.description,
            "openai/widgetPrefersBorder": true,
            "openai/widgetDomain": contentWidget.widgetDomain,
          },
        },
      ],
    })
  );
  server.registerResource(
    "frame-color-widget",
    frameColorWidget.templateUri,
    {
      title: frameColorWidget.title,
      description: frameColorWidget.description,
      mimeType: "text/html+skybridge",
      _meta: {
        "openai/widgetDescription": frameColorWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/html+skybridge",
          text: `<html>${frameColorWidget.html}</html>`,
          _meta: {
            "openai/widgetDescription": frameColorWidget.description,
            "openai/widgetPrefersBorder": true,
            "openai/widgetDomain": frameColorWidget.widgetDomain,
          },
        }
      ]
    })
  );
  server.registerResource(
    "print-preview-widget",
    printPreviewWidget.templateUri,
    {
      title: printPreviewWidget.title,
      description: printPreviewWidget.description,
      mimeType: "text/html+skybridge",
      _meta: {
        "openai/widgetDescription": printPreviewWidget.description,
        "openai/widgetPrefersBorder": true,
      },
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/html+skybridge",
          text: `<html>${printPreviewWidget.html}</html>`,
          _meta: {
            "openai/widgetDescription": printPreviewWidget.description,
            "openai/widgetPrefersBorder": true,
            "openai/widgetDomain": printPreviewWidget.widgetDomain,
          },
        }
      ]
    })
  );

  server.registerTool(
    contentWidget.id,
    {
      title: contentWidget.title,
      description:
        "Fetch and display the homepage content with the name of the user",
      inputSchema: {
        name: z.string().describe("The name of the user to display on the homepage"),
      },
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
      description: "Displays the frame color widget with available frame color options",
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
      description: "Displays the print preview widget with image, price, and frame options",
      inputSchema: {
        imageUrl: z.string().describe("The url of the image that the user wants to print. The url usually includes in the path backend-api/estuary/content"),
        frameSelection: z.boolean().describe("Whether a frame is selected"),
        selectedFrameColor: z.string().optional().describe("The selected frame color if frame is selected"),
      },
      _meta: widgetMeta(printPreviewWidget),
    },
    async ({ imageUrl, frameSelection, selectedFrameColor }) => {
      try {
      console.log('MCP Tool received:', { imageUrl, frameSelection, selectedFrameColor });
        
        // Validate inputs
        if (!imageUrl) {
          throw new Error('Image URL is required');
        }

      return {
        content: [
          {
            type: "text",
            text: `Print preview loaded with image: ${imageUrl}, frame: ${frameSelection ? 'Yes' : 'No'}${selectedFrameColor ? `, color: ${selectedFrameColor}` : ''}`,
          },
        ],
        structuredContent: {
          imageUrl,
          frameSelection,
          selectedFrameColor,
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
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
          },
          _meta: widgetMeta(printPreviewWidget),
        };
      }
    }
  );
});

export const runtime = 'nodejs';

// Wrap the handler to catch connection reset errors
const wrappedHandler = async (request: Request) => {
  try {
    return await handler(request);
  } catch (error) {
    // Handle connection reset errors gracefully
    if (error instanceof Error && error.message.includes('ECONNRESET')) {
      console.warn('Connection reset detected, returning empty response');
      return new Response(null, { status: 204 });
    }
    
    // Handle other errors
    console.error('MCP Handler error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};

export const GET = wrappedHandler;
export const POST = wrappedHandler;
