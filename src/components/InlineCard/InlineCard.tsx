"use client";

interface InlineCardProps {
  children: React.ReactNode;
  title?: string;
}

export default function InlineCard({ children, title }: InlineCardProps) {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-default bg-surface shadow-lg p-4">
        {title && (
      <h2 className="heading-lg mb-4">
        {title}
      </h2>      
        )}
      <div>
        {children}
      </div>
    </div>
  );
}