"use client";
import {useWidgetProps} from "../hooks";
import InlineCard from "@/src/components/InlineCard/InlineCard";
import { Button } from "@openai/apps-sdk-ui/components/Button";
import { useState } from "react";
import { useCallTool } from "../hooks/use-call-tool";

interface PrintPreviewProps extends Record<string, unknown> {
  imageUrl?: string;
  frameSelection: boolean;
  selectedFrameColor?: string;
  sizeOptionId?: string;
  email?: string;
}

export default function PrintPreview() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const callTool = useCallTool();

  const placeholderPrintPreview: PrintPreviewProps = {
    imageUrl: undefined,
    frameSelection: false,
    selectedFrameColor: undefined,
    sizeOptionId: undefined,
    email: undefined,
  }    
  
  const toolOutput = useWidgetProps<{
    imageUrl?: string;
    frameSelection?: boolean;
    selectedFrameColor?: string;
    sizeOptionId?: string;
    email?: string;
  }>();
  
  const printPreview = toolOutput ?? placeholderPrintPreview;
  
  if (!printPreview) {
    return null;
  }

  const handleBuyNow = async () => {
    if (!printPreview.imageUrl || !printPreview.sizeOptionId || !printPreview.email) {
      return;
    }

    setIsProcessing(true);
    try {
      const result = await callTool("create_print_order", {
        imageUrl: printPreview.imageUrl,
        email: printPreview.email,
        sizeOptionId: printPreview.sizeOptionId,
        frameColorId: printPreview.selectedFrameColor,
      });

      if (result?.result) {
        try {
          // Try to parse as JSON if it's a string
          const parsed = typeof result.result === 'string' 
            ? JSON.parse(result.result) 
            : result.result;
          
          if (parsed?.structuredContent?.checkoutUrl) {
            setCheckoutUrl(parsed.structuredContent.checkoutUrl);
            // Open checkout URL in new window if available
            if (typeof window !== "undefined" && parsed.structuredContent.checkoutUrl) {
              window.open(parsed.structuredContent.checkoutUrl, "_blank");
            }
          }
        } catch (e) {
          // If parsing fails, result might be plain text with URL
          console.log("Could not parse tool result as JSON:", e);
        }
      }
    } catch (error) {
      console.error("Error creating order:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <InlineCard>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-surface-subtle rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
            <img 
              src={printPreview.imageUrl || "/file.svg"} 
              alt="Selected artwork preview" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="heading-md">
              Your print preview
            </h3>
            <p className="text-secondary text-sm mt-1">
              {printPreview.frameSelection ? `Framed${printPreview.selectedFrameColor ? ` (${printPreview.selectedFrameColor})` : ''}` : 'Unframed'}
            </p>
          </div>
        </div>
        {checkoutUrl ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-secondary">Checkout link generated!</p>
            <Button 
              color="primary" 
              block
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.open(checkoutUrl, "_blank");
                }
              }}
            >
              Complete Order
            </Button>
          </div>
        ) : (
          <Button 
            color="primary" 
            block 
            onClick={handleBuyNow}
            disabled={isProcessing || !printPreview.imageUrl || !printPreview.sizeOptionId || !printPreview.email}
          >
            {isProcessing ? "Processing..." : "Buy Now"}
          </Button>
        )}
        {(!printPreview.imageUrl || !printPreview.sizeOptionId || !printPreview.email) && (
          <p className="text-xs text-secondary">
            Please select a print size and provide an email before checkout.
          </p>
        )}
      </div>
    </InlineCard>
  );
}
