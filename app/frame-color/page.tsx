"use client";

import { Plus } from "lucide-react";
import { useWidgetProps } from "../hooks";
import InlineCard from "@/src/components/InlineCard/InlineCard";
interface MenuItem {
  id: string;
  name: string;
  price: string;
  image: string;
}

const placeholderMenuItems: MenuItem[] = [
  {
    id: "1",
    name: "Antique Gold",
    price: "$21.50",
    image: "/frame-colors/antique-gold.png",
  },
  {
    id: "2",
    name: "Black",
    price: "$16.50",
    image: "/frame-colors/black.png",
  },
  {
    id: "3",
    name: "Antique Silver",
    price: "$18.50",
    image: "/frame-colors/antique-silver.png",
  },
  {
    id: "4",
    name: "Brown",
    price: "$21.00",
    image: "/frame-colors/brown.png",
  },
  {
    id: "5",
    name: "White",
    price: "$20.90",
    image: "/frame-colors/white.png",
  },
  {
    id: "6",
    name: "Natural",
    price: "$20.90",
    image: "/frame-colors/natural.png",
  },
  {
    id: "7",
    name: "Grey",
    price: "$20.90",
    image: "/frame-colors/grey.png",
  },
];

export default function FrameColor() {
  const handleFrameColorSelection = async (colorId: string, colorName: string) => {
    // Handle frame color selection
    // This could trigger a tool call or update widget state
    console.log('Selected frame color:', colorId, colorName);
    // In a real implementation, this could call a tool to update the selection
    // For now, ChatGPT will handle the selection via tool calls
  };

  const toolOutput = useWidgetProps<{
    menuItems?: MenuItem[];    
  }>();
  const menuItems = toolOutput?.menuItems ?? placeholderMenuItems;
  if (!menuItems) {
    return null;
  }
  return (
    <InlineCard title="Frame Color">
      {!menuItems.length && (
        <p className="text-secondary text-sm px-4">No frame colors found</p>
      )}
      <div className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => handleFrameColorSelection(item.id, item.name)}
            className="flex items-center gap-4 border-b border-subtle p-4 first:pt-0 last:border-b-0 cursor-pointer hover:bg-surface-subtle transition-colors"
          >
            <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-base sm:text-lg truncate">
                {item.name}
              </h3>
              <p className="text-secondary text-sm truncate">
                {item.price}
              </p>
            </div>
            <div className="w-10 h-10 bg-surface-subtle rounded-full flex items-center justify-center flex-shrink-0">
              <Plus className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </InlineCard>
  );
}
