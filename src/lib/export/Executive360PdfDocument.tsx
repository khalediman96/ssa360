import {
  Document,
  Image,
  Page,
  Text,
  View,
} from "@react-pdf/renderer";
import type { Executive360PdfModel, PdfBlock } from "@/lib/export/executive-360-pdf-types";
import { createPdfStyles } from "@/lib/export/executive-360-pdf-styles";
import { PdfRichText } from "@/lib/export/PdfRichText";
import { PdfChartBlockView } from "@/lib/export/PdfChartBlockView";

function PdfBlockView({
  block,
  styles,
  rtl,
  bodyFont,
}: {
  block: PdfBlock;
  styles: ReturnType<typeof createPdfStyles>;
  rtl: boolean;
  bodyFont: string;
}) {
  if (block.kind === "timeline") {
    return (
      <View style={styles.timelineList}>
        {block.intro ? (
          <Text style={[styles.timelineIntro, { fontFamily: bodyFont }]}>
            {block.intro}
          </Text>
        ) : null}
        {block.entries.map((entry, i) => (
          <View
            key={`tl-${i}-${entry.when}-${entry.title}`}
            wrap
            style={[
              styles.timelineEntry,
              i % 2 === 1 ? styles.timelineEntryAlt : undefined,
            ]}
          >
            <View
              style={[
                styles.timelineHead,
                rtl ? styles.timelineHeadRtl : undefined,
              ]}
            >
              <Text style={[styles.timelineCategory, { fontFamily: bodyFont }]}>
                {entry.category}
              </Text>
              <Text style={[styles.timelineWhen, { fontFamily: bodyFont }]}>
                {entry.when}
              </Text>
            </View>
            <PdfRichText style={styles.timelineTitle} bodyFont={bodyFont}>
              {entry.title}
            </PdfRichText>
            {entry.summary ? (
              <PdfRichText style={styles.timelineBody} bodyFont={bodyFont}>
                {entry.summary}
              </PdfRichText>
            ) : null}
            {entry.statusLine ? (
              <PdfRichText style={styles.timelineImpact} bodyFont={bodyFont}>
                {entry.statusLine}
              </PdfRichText>
            ) : null}
            {entry.financialLine ? (
              <PdfRichText style={styles.timelineImpact} bodyFont={bodyFont}>
                {entry.financialLine}
              </PdfRichText>
            ) : null}
            <PdfRichText style={styles.timelineMeta} bodyFont={bodyFont}>
              {entry.metaLine}
            </PdfRichText>
          </View>
        ))}
      </View>
    );
  }

  if (block.kind === "chart") {
    return (
      <PdfChartBlockView
        block={block}
        styles={styles}
        bodyFont={bodyFont}
      />
    );
  }

  if (block.kind === "kv") {
    return (
      <View>
        {block.rows.map((row, i) => (
          <View
            key={`${row.label}-${i}`}
            style={[styles.kvRow, rtl ? styles.kvRowRtl : undefined]}
          >
            <Text style={[styles.kvLabel, { fontFamily: bodyFont }]}>
              {row.label}
            </Text>
            <PdfRichText style={styles.kvValue} bodyFont={bodyFont}>
              {row.value}
            </PdfRichText>
          </View>
        ))}
      </View>
    );
  }

  const colCount = block.columns.length;
  const cellColStyle = styles.tableCellCol;
  const cellTextStyle = styles.tableCellText;
  const headerTextStyle = [styles.tableCellHeader, { fontFamily: bodyFont }];

  return (
    <View style={styles.table}>
      <View
        wrap={false}
        style={[styles.tableHeader, rtl ? styles.tableHeaderRtl : undefined]}
      >
        {block.columns.map((col, ci) => (
          <View key={`h-${ci}-${col}`} style={cellColStyle}>
            <Text style={headerTextStyle}>{col}</Text>
          </View>
        ))}
      </View>
      {block.rows.map((row, ri) => (
        <View
          key={`r-${ri}`}
          wrap={false}
          style={[
            styles.tableRow,
            rtl ? styles.tableRowRtl : undefined,
            ri % 2 === 1 ? styles.tableRowAlt : undefined,
          ]}
        >
          {row.map((cell, ci) => (
            <View key={`c-${ri}-${ci}`} style={cellColStyle}>
              <PdfRichText style={cellTextStyle} bodyFont={bodyFont}>
                {cell}
              </PdfRichText>
            </View>
          ))}
          {row.length < colCount
            ? Array.from({ length: colCount - row.length }).map((_, i) => (
                <View key={`pad-${i}`} style={cellColStyle} />
              ))
            : null}
        </View>
      ))}
    </View>
  );
}

export function Executive360PdfDocument({
  model,
}: {
  model: Executive360PdfModel;
}) {
  const rtl = model.direction === "rtl";
  const styles = createPdfStyles(model.bodyFont, model.direction);
  const footerNote =
    model.locale === "ar"
      ? "تصدير تجريبي — SSP Executive 360°"
      : "SSP Executive 360° — demo export";

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        <View style={[styles.header, rtl ? styles.headerRtl : undefined]}>
          <Image src={model.logoSrc} style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={[styles.title, { fontFamily: model.bodyFont }]}>
              {model.title}
            </Text>
            <Text style={[styles.subtitle, { fontFamily: model.bodyFont }]}>
              {model.subject}
            </Text>
          </View>
        </View>

        {model.sections.map((section, si) => (
          <View key={`${section.title}-${si}`} style={styles.section} wrap>
            <Text style={[styles.sectionTitle, { fontFamily: model.bodyFont }]}>
              {section.title}
            </Text>
            {section.executiveComment ? (
              <View style={styles.executiveComment}>
                <Text
                  style={[
                    styles.executiveCommentLabel,
                    { fontFamily: model.bodyFont },
                  ]}
                >
                  {model.locale === "ar"
                    ? "تعليق المدير التنفيذي"
                    : "Executive comment"}
                </Text>
                <PdfRichText
                  style={styles.executiveCommentBody}
                  bodyFont={model.bodyFont}
                >
                  {section.executiveComment}
                </PdfRichText>
              </View>
            ) : null}
            {section.blocks.map((block, bi) => (
              <PdfBlockView
                key={`b-${si}-${bi}`}
                block={block}
                styles={styles}
                rtl={rtl}
                bodyFont={model.bodyFont}
              />
            ))}
          </View>
        ))}

        <View
          style={[styles.footer, rtl ? styles.footerRtl : undefined]}
          fixed
        >
          <Text style={[styles.footerText, { fontFamily: model.bodyFont }]}>
            {footerNote}
          </Text>
          <Text
            style={[styles.footerText, { fontFamily: model.bodyFont }]}
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}