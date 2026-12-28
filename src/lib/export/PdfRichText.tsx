import { Text } from "@react-pdf/renderer";
import { DIRHAM_UNICODE } from "dirham";
import type { ReactNode } from "react";

type PdfRichTextProps = {
  children: string;
  style?: Record<string, string | number>;
  bodyFont: string;
};

export function PdfRichText({ children, style, bodyFont }: PdfRichTextProps) {
  const text = children ?? "";
  const baseStyle = { ...style, fontFamily: bodyFont };
  if (!text.includes(DIRHAM_UNICODE)) {
    return <Text style={baseStyle}>{text}</Text>;
  }

  const parts = text.split(DIRHAM_UNICODE);
  const nodes: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    if (i > 0) {
      nodes.push(
        <Text key={`d-${i}`} style={{ ...baseStyle, fontFamily: "Dirham" }}>
          {DIRHAM_UNICODE}
        </Text>,
      );
    }
    if (parts[i]) {
      nodes.push(
        <Text key={`t-${i}`} style={baseStyle}>
          {parts[i]}
        </Text>,
      );
    }
  }
  return <Text style={baseStyle}>{nodes}</Text>;
}