"use client";
import {useWidgetProps} from "../hooks";
import InlineCard from "@/src/components/InlineCard/InlineCard";
import { Button } from "@openai/apps-sdk-ui/components/Button";
interface PrintPreviewProps extends Record<string, unknown> {
  imageUrl: string;
  frameSelection: boolean;
  selectedFrameColor?: string;
}


export default function PrintPreview() {
  const placeholderPrintPreview: PrintPreviewProps = {
    imageUrl: "/print-preview/print-preview.png",
    frameSelection: false,
    selectedFrameColor: undefined,
  }    
    const toolOutput = useWidgetProps<{
      imageUrl?: string;
      frameSelection?: boolean;
      selectedFrameColor?: string;
    }>();
    const printPreview = toolOutput ?? placeholderPrintPreview;
    if (!printPreview) {
      return null;
    }
  return (
    <InlineCard>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-surface-subtle rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img 
              src={printPreview.imageUrl || "https://chatgpt.com/backend-api/estuary/content?id=file_00000000b5b061f6b7b728c1a4c18554&ts=489107&p=fs&cid=1&sig=37250a09cfd7f18376cc902b47ca1f19490dbf2ab7be549b8ebe07c02c424c2f&v=0"} 
              alt="Print Preview" 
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
        <Button color="primary" block>Buy Now</Button>
      </div>
    </InlineCard>
  );
}
