"use client";

import React from "react";
import { List, useDynamicRowHeight, type RowComponentProps } from "react-window";

// Sample data: strings of wildly varying length
const items: string[] = Array.from({ length: 1000 }, (_, i) => {
  const lengths = [
    `Short item ${i}.`,
    `A medium-length item ${i} that wraps onto a second line depending on container width.`,
    `A much longer item ${i} — this one has enough text to wrap across three or even four lines in a narrow list, which is exactly the kind of variable height that VariableSizeList/useDynamicRowHeight is meant to handle gracefully without you precomputing anything.`,
  ];
  return lengths[i % lengths.length];
});

type RowProps = {
  items: string[];
};

function Row({ index, style, items }: RowComponentProps<RowProps>) {
  return (
    <div
      style={{
        ...style,
        padding: "8px 12px",
        borderBottom: "1px solid #eee",
        boxSizing: "border-box",
        whiteSpace: "normal",
        wordBreak: "break-word",
      }}
    >
      {items[index]}
    </div>
  );
}

export default function App() {
  const rowHeight = useDynamicRowHeight({ defaultRowHeight: 50 });

  return (
    <List
      rowComponent={Row}
      rowCount={items.length}
      rowHeight={rowHeight}
      rowProps={{ items }}
      style={{ height: 500, width: 400, border: "1px solid #ddd" }}
    />
  );
}