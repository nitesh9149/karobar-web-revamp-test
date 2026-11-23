import { region } from "@/config/region";
import { useBridgeContext } from "@/context/bridge-context";
import { generateBarcodeEncoding } from "@/utils";
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
  Svg,
  Rect,
  G,
} from "@react-pdf/renderer";

// A4 dimensions in points
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

// mm to points conversion factor
const MM_TO_PT = 2.834645669;

// generateBarcodeEncoding renders each Code 128 module 2px wide
const BARCODE_MODULE_PX = 2;
// Code 128 needs a blank quiet zone of at least 10 modules on each side
const QUIET_ZONE_MODULES = 10;
// Conservative line-height multiplier for estimating text height; the tallest
// PDF font (hindSiliguri) has a 1.62 line height
const TEXT_LINE_HEIGHT = 1.65;

type BarcodeEncoding = ReturnType<typeof generateBarcodeEncoding>;

// Scales the bars to fill `availableWidth` while keeping the quiet zone clear.
// Scanners fail on narrow modules, so the bars should be as wide as the label
// allows. `edgeMargin` is blank space already beside `availableWidth` (label
// padding); it counts towards the quiet zone so the bars can grow into it.
const getBarcodeLayout = (
  encodingWidth: number,
  availableWidth: number,
  edgeMargin: number,
) => {
  const quietZone = QUIET_ZONE_MODULES * BARCODE_MODULE_PX;
  const scale = Math.min(
    (availableWidth + edgeMargin * 2) / (encodingWidth + quietZone * 2),
    availableWidth / encodingWidth,
  );

  return {
    scale,
    offsetX: (availableWidth - encodingWidth * scale) / 2,
  };
};

const BarcodeBars = ({
  encoding,
  availableWidth,
  y,
  height,
  edgeMargin = 0,
}: {
  encoding: NonNullable<BarcodeEncoding>;
  availableWidth: number;
  y: number;
  height: number;
  edgeMargin?: number;
}) => {
  const { scale, offsetX } = getBarcodeLayout(
    encoding.width,
    availableWidth,
    edgeMargin,
  );

  return (
    <G>
      {encoding.bars.map((bar, barIndex) => (
        <Rect
          key={barIndex}
          x={offsetX + bar.x * scale}
          y={y}
          width={bar.width * scale}
          height={height}
          fill="#000000"
        />
      ))}
    </G>
  );
};

// Ascender of each PDF font as a fraction of the font size: react-pdf puts a
// <Text>'s baseline this far below the top of its box
const PDF_FONT_ASCENT: Record<string, number> = {
  inter: 0.969,
  notoSans: 1.069,
  hindSiliguri: 1.116,
};
const fontAscent = PDF_FONT_ASCENT[region.pdfFontName] ?? 1;

// One line of label text, centred across `width`, with its baseline at
// `baselineY`. Label text used to be SVG <Text>, but Safari's PDF engine
// drops react-pdf's SVG text when printing, while regular <Text> prints fine.
const LabelText = ({
  children,
  width,
  baselineY,
  fontSize,
  fontWeight,
}: {
  children: React.ReactNode;
  width: number;
  baselineY: number;
  fontSize: number;
  fontWeight: number;
}) => (
  <Text
    style={{
      position: "absolute",
      left: 0,
      top: baselineY - fontSize * fontAscent,
      width,
      fontSize,
      fontWeight,
      lineHeight: 1,
      textAlign: "center",
      maxLines: 1,
      textOverflow: "ellipsis",
    }}
  >
    {children}
  </Text>
);

// Gap between the two columns of a 2-across label-printer roll
export const TWO_LABEL_COLUMN_GAP_MM = 5;

const LABEL_CONFIGS: Record<
  string,
  {
    width: number;
    height: number;
    cols: number;
    rows: number;
    fontScale: number;
    barcodeHeight: number;
    padding: number;
    isLabelPrinter?: boolean;
    // Label printers only: blank space between labels across the roll. Must
    // be included in `pageWidth` (cols × width + (cols − 1) × columnGap).
    columnGap?: number;
    pageWidth?: number;
    pageHeight?: number;
    topMargin?: number;
    leftMargin?: number;
    horizontalPitch?: number;
    verticalPitch?: number;
    barcodeShiftRight?: number;
    // When true the cell anchors content to the top and removes top/bottom
    // padding — used for small labels where centered layout would clip the
    // bottom content. Larger labels stay centered (default false).
    tightVerticalLayout?: boolean;
  }
> = {
  // ST-65 A4100 (Oddy / L-7651): 5 across × 13 along on A4
  "65_labels": {
    width: 38.1 * MM_TO_PT,
    height: 21.2 * MM_TO_PT,
    cols: 5,
    rows: 13,
    fontScale: 0.7,
    barcodeHeight: 16,
    padding: 2,
    topMargin: 10.897 * MM_TO_PT,
    leftMargin: 4.191 * MM_TO_PT,
    horizontalPitch: 40.564 * MM_TO_PT,
    verticalPitch: 21.184 * MM_TO_PT,
    barcodeShiftRight: 5,
    tightVerticalLayout: true,
  },
  // ST-48 A4100: 4 across × 12 along on A4 (45.7 × 21.1 mm labels)
  "48_labels": {
    width: 45.7 * MM_TO_PT,
    height: 21.1 * MM_TO_PT,
    cols: 4,
    rows: 12,
    fontScale: 0.75,
    barcodeHeight: 16,
    padding: 2,
    topMargin: 21.336 * MM_TO_PT,
    leftMargin: 9.652 * MM_TO_PT,
    horizontalPitch: 48.26 * MM_TO_PT,
    verticalPitch: 21.082 * MM_TO_PT,
    barcodeShiftRight: 6,
    tightVerticalLayout: true,
  },
  // ST-24 A4100: 3 across × 8 along on A4 (64 × 34 mm labels)
  "24_labels": {
    width: 64 * MM_TO_PT,
    height: 34 * MM_TO_PT,
    cols: 3,
    rows: 8,
    fontScale: 1,
    barcodeHeight: 40,
    padding: 5,
    topMargin: 12.979 * MM_TO_PT,
    leftMargin: 4.597 * MM_TO_PT,
    horizontalPitch: 66.472 * MM_TO_PT,
    verticalPitch: 33.858 * MM_TO_PT,
  },
  // ST-12 A4100: 2 across × 6 along on A4 (100 × 44.15 mm labels)
  "12_labels": {
    width: 100 * MM_TO_PT,
    height: 44.15 * MM_TO_PT,
    cols: 2,
    rows: 6,
    fontScale: 1.2,
    barcodeHeight: 55,
    padding: 6,
    topMargin: 7.62 * MM_TO_PT,
    leftMargin: 3.81 * MM_TO_PT,
    horizontalPitch: 103.124 * MM_TO_PT,
    verticalPitch: 46.482 * MM_TO_PT,
  },
  // Label Printer configurations - custom page sizes
  "2_labels": {
    width: 50 * MM_TO_PT,
    height: 25 * MM_TO_PT,
    cols: 2,
    rows: 1,
    fontScale: 0.7,
    barcodeHeight: 25,
    padding: 3,
    isLabelPrinter: true,
    columnGap: TWO_LABEL_COLUMN_GAP_MM * MM_TO_PT,
    pageWidth: (100 + TWO_LABEL_COLUMN_GAP_MM) * MM_TO_PT,
    pageHeight: 25 * MM_TO_PT,
  },
  "1_label": {
    width: 100 * MM_TO_PT,
    height: 50 * MM_TO_PT,
    cols: 1,
    rows: 1,
    fontScale: 1.2,
    barcodeHeight: 50,
    padding: 5,
    isLabelPrinter: true,
    pageWidth: 100 * MM_TO_PT,
    pageHeight: 50 * MM_TO_PT,
  },
  "1_label_large": {
    width: 50 * MM_TO_PT,
    height: 25 * MM_TO_PT,
    cols: 1,
    rows: 1,
    fontScale: 0.7,
    barcodeHeight: 25,
    padding: 3,
    isLabelPrinter: true,
    pageWidth: 50 * MM_TO_PT,
    pageHeight: 25 * MM_TO_PT,
  },
  "2_labels_small": {
    width: 38 * MM_TO_PT,
    height: 25 * MM_TO_PT,
    cols: 2,
    rows: 1,
    fontScale: 0.65,
    barcodeHeight: 22,
    padding: 3,
    isLabelPrinter: true,
    columnGap: TWO_LABEL_COLUMN_GAP_MM * MM_TO_PT,
    pageWidth: (76 + TWO_LABEL_COLUMN_GAP_MM) * MM_TO_PT,
    pageHeight: 25 * MM_TO_PT,
  },
};

const weights = [400, 500, 600, 700];

Font.register({
  family: region.pdfFontName,
  fonts: weights.map((weight) => {
    return {
      src: `/fonts/${region.pdfFontName}/${weight}.ttf`,
      fontWeight: weight,
    };
  }),
});

Font.registerEmojiSource({
  format: "png",
  url: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
});

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    padding: 0,
    margin: 0,
    backgroundColor: "#ffffff",
    fontFamily: region.pdfFontName,
  },
});

type BarcodeItem = {
  name?: string;
  barcode?: string;
  mrp?: number;
  price?: number;
  quantity?: number;
};

type BarcodeBridgeContext = {
  selectedPaperSize: string;
  items: BarcodeItem[];
  business: { name?: string };
  includeOptions: {
    includeBusinessName: boolean;
    includeItemName: boolean;
    includePrice: boolean;
    includeMRP: boolean;
    includeCurrency: boolean;
  };
  currencyPositionFormatter: (
    amount: number | undefined,
    options: { showCurrencySymbol: boolean },
  ) => string;
  t: (key: string) => string;
};

const BarcodePdf = () => {
  const {
    selectedPaperSize,
    items,
    business,
    includeOptions,
    currencyPositionFormatter,
    t,
  } = useBridgeContext() as BarcodeBridgeContext;

  const {
    includeBusinessName,
    includeItemName,
    includePrice,
    includeMRP,
    includeCurrency,
  } = includeOptions;

  const config = LABEL_CONFIGS[selectedPaperSize];

  if (!config) {
    return null;
  }

  // Determine page dimensions based on printer type
  const isLabelPrinter = config.isLabelPrinter ?? false;
  const pageWidth = isLabelPrinter ? config.pageWidth! : A4_WIDTH;
  const pageHeight = isLabelPrinter ? config.pageHeight! : A4_HEIGHT;

  // When the config carries exact paper specs (margins + pitches from the
  // sticker datasheet) we honor them verbatim so the print lands on the
  // pre-cut labels. Otherwise we fall back to evenly distributing labels.
  const hasExactPaperSpecs =
    !isLabelPrinter &&
    config.topMargin !== undefined &&
    config.leftMargin !== undefined &&
    config.horizontalPitch !== undefined &&
    config.verticalPitch !== undefined;

  const totalLabelsWidth = config.cols * config.width;
  const horizontalGap = isLabelPrinter
    ? (config.columnGap ?? 0)
    : hasExactPaperSpecs
      ? Math.max(0, config.horizontalPitch! - config.width)
      : (pageWidth - totalLabelsWidth) / (config.cols + 1);

  const totalLabelsHeight = config.rows * config.height;
  const verticalGap = isLabelPrinter
    ? 0
    : hasExactPaperSpecs
      ? Math.max(0, config.verticalPitch! - config.height)
      : (pageHeight - totalLabelsHeight) / (config.rows + 1);

  const pageTopPadding = isLabelPrinter
    ? 0
    : hasExactPaperSpecs
      ? config.topMargin!
      : verticalGap;
  const pageLeftPadding = isLabelPrinter
    ? 0
    : hasExactPaperSpecs
      ? config.leftMargin!
      : horizontalGap;
  const pageRightPadding =
    isLabelPrinter || hasExactPaperSpecs ? 0 : horizontalGap;
  const pageBottomPadding =
    isLabelPrinter || hasExactPaperSpecs ? 0 : verticalGap;

  // Generate barcode encoding data for all items and repeat based on quantity
  // Using react-pdf's SVG components for crisp vector rendering
  const itemsWithBarcodes = items?.flatMap((item) => {
    const quantity = item.quantity || 1;
    return Array(quantity)
      .fill(null)
      .map(() => ({
        ...item,
        barcodeEncoding: generateBarcodeEncoding(item?.barcode ?? ""),
      }));
  });

  // Split items into pages
  const labelsPerPage = config.cols * config.rows;
  const pages: (typeof itemsWithBarcodes)[] = [];
  for (let i = 0; i < itemsWithBarcodes.length; i += labelsPerPage) {
    pages.push(itemsWithBarcodes.slice(i, i + labelsPerPage));
  }

  // Get page size for react-pdf
  const getPageSize = () => {
    if (isLabelPrinter) {
      return { width: pageWidth, height: pageHeight };
    }
    return "A4";
  };

  const mrpTitle = t("mrp");
  const priceTitle = t("price");

  return (
    <Document>
      {pages.map((pageItems, pageIndex) => {
        // Split page items into rows
        const rows: (typeof pageItems)[] = [];
        for (let i = 0; i < pageItems.length; i += config.cols) {
          rows.push(pageItems.slice(i, i + config.cols));
        }

        return (
          <Page key={pageIndex} size={getPageSize()} style={styles.page}>
            <View
              style={{
                paddingTop: pageTopPadding,
                paddingLeft: pageLeftPadding,
                paddingRight: pageRightPadding,
                paddingBottom: pageBottomPadding,
              }}
            >
              {rows.map((rowItems, rowIndex) => (
                <View
                  key={rowIndex}
                  style={{
                    flexDirection: "row",
                    gap: horizontalGap,
                    marginBottom: rowIndex < rows.length - 1 ? verticalGap : 0,
                  }}
                >
                  {rowItems.map((item, colIndex) => {
                    const labelWidth = config.width - config.padding * 2;
                    const labelHeight = config.height - config.padding * 2;
                    const fontSize = {
                      business: 8 * config.fontScale,
                      item: 9 * config.fontScale,
                      price: 8.5 * config.fontScale,
                      barcode: 10 * config.fontScale,
                    };

                    // For label printers: bars as SVG, text placed by
                    // explicit baselines on top of them
                    if (isLabelPrinter) {
                      const priceText = [
                        includeMRP
                          ? `${mrpTitle}: ${currencyPositionFormatter(item?.mrp, { showCurrencySymbol: includeCurrency })}`
                          : "",
                        includePrice
                          ? `${priceTitle}: ${currencyPositionFormatter(item?.price, { showCurrencySymbol: includeCurrency })}`
                          : "",
                      ]
                        .filter(Boolean)
                        .join("  ");

                      // Calculate Y positions
                      let yOffset = fontSize.business;
                      const businessY = includeBusinessName ? yOffset : 0;
                      yOffset = includeBusinessName
                        ? yOffset + fontSize.business - 1
                        : yOffset;

                      const itemY = includeItemName
                        ? yOffset + fontSize.item * 0.8
                        : yOffset;
                      yOffset = includeItemName
                        ? yOffset + fontSize.item + 2
                        : yOffset;

                      const priceY = priceText
                        ? yOffset + fontSize.price * 0.8
                        : yOffset;
                      yOffset = priceText
                        ? yOffset + fontSize.price + 3
                        : yOffset;

                      // Check if there's any text above the barcode
                      const hasTextAbove =
                        includeBusinessName || includeItemName || priceText;

                      // Stretch the bars into whatever height the text leaves
                      // free — short bars are hard for scanners to pick up
                      const barcodeHeight = Math.max(
                        config.barcodeHeight,
                        labelHeight -
                          (hasTextAbove ? yOffset : 0) -
                          fontSize.barcode -
                          3,
                      );

                      // Calculate total barcode section height (barcode + number below it)
                      const barcodeSectionHeight =
                        barcodeHeight + fontSize.barcode + 2;

                      // If no text above, center the barcode vertically
                      const barcodeY = hasTextAbove
                        ? yOffset
                        : (labelHeight - barcodeSectionHeight) / 2;
                      const barcodeNumberY =
                        barcodeY + barcodeHeight + fontSize.barcode + 2;

                      return (
                        <View
                          key={colIndex}
                          style={{
                            width: config.width,
                            height: config.height,
                            padding: config.padding,
                          }}
                        >
                          {/* Unpadded box so the absolute text offsets are
                              measured from the same origin as the bars */}
                          <View
                            style={{
                              position: "relative",
                              width: labelWidth,
                              height: labelHeight,
                            }}
                          >
                            {/* Barcode bars */}
                            <Svg
                              viewBox={`0 0 ${labelWidth} ${labelHeight}`}
                              style={{ width: labelWidth, height: labelHeight }}
                            >
                              {item.barcodeEncoding && (
                                <BarcodeBars
                                  encoding={item.barcodeEncoding}
                                  availableWidth={labelWidth}
                                  y={barcodeY}
                                  height={barcodeHeight}
                                  edgeMargin={config.padding}
                                />
                              )}
                            </Svg>

                            {/* Business Name */}
                            {includeBusinessName && business?.name && (
                              <LabelText
                                width={labelWidth}
                                baselineY={businessY}
                                fontSize={fontSize.business}
                                fontWeight={600}
                              >
                                {business.name}
                              </LabelText>
                            )}

                            {/* Item Name */}
                            {includeItemName && item?.name && (
                              <LabelText
                                width={labelWidth}
                                baselineY={itemY}
                                fontSize={fontSize.item}
                                fontWeight={700}
                              >
                                {item.name}
                              </LabelText>
                            )}

                            {/* Price Info */}
                            {priceText && (
                              <LabelText
                                width={labelWidth}
                                baselineY={priceY}
                                fontSize={fontSize.price}
                                fontWeight={600}
                              >
                                {priceText}
                              </LabelText>
                            )}

                            {/* Barcode Number */}
                            {item?.barcode && (
                              <LabelText
                                width={labelWidth}
                                baselineY={barcodeNumberY}
                                fontSize={fontSize.barcode}
                                fontWeight={700}
                              >
                                {item.barcode}
                              </LabelText>
                            )}
                          </View>
                        </View>
                      );
                    }

                    // For regular printers: use standard Text components
                    const hasPriceText = includeMRP || includePrice;
                    const contentHeight = config.tightVerticalLayout
                      ? config.height
                      : labelHeight;
                    const textHeight =
                      (includeBusinessName
                        ? fontSize.business * TEXT_LINE_HEIGHT + 1
                        : 0) +
                      (includeItemName
                        ? fontSize.item * TEXT_LINE_HEIGHT + 2
                        : 0) +
                      (hasPriceText
                        ? fontSize.price * TEXT_LINE_HEIGHT + 2
                        : 0) +
                      fontSize.barcode * TEXT_LINE_HEIGHT +
                      1;
                    // Stretch the bars into whatever height the text leaves
                    // free — short bars are hard for scanners to pick up
                    const barcodeHeight = Math.max(
                      config.barcodeHeight,
                      contentHeight - textHeight - 2,
                    );
                    const barcodeShift = config.barcodeShiftRight ?? 0;

                    return (
                      <View
                        key={colIndex}
                        style={{
                          width: config.width,
                          height: config.height,
                          ...(hasExactPaperSpecs
                            ? {}
                            : { border: "1px solid #CCC" }),
                          paddingLeft: config.padding,
                          paddingRight: config.padding,
                          paddingTop: config.tightVerticalLayout
                            ? 0
                            : config.padding,
                          paddingBottom: config.tightVerticalLayout
                            ? 0
                            : config.padding,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: config.tightVerticalLayout
                            ? "flex-start"
                            : "center",
                        }}
                      >
                        {/* Business Name */}
                        {includeBusinessName && (
                          <Text
                            style={{
                              color: "#181818",
                              fontSize: fontSize.business,
                              marginBottom: 1,
                              textAlign: "center",
                              maxLines: 1,
                              textOverflow: "ellipsis",
                            }}
                          >
                            {business?.name}
                          </Text>
                        )}

                        {/* Item Name */}
                        {includeItemName && (
                          <Text
                            style={{
                              color: "#000000",
                              fontSize: fontSize.item,
                              fontWeight: 500,
                              marginBottom: 2,
                              textAlign: "center",
                              maxLines: 1,
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item?.name}
                          </Text>
                        )}

                        {/* Price Info */}
                        {hasPriceText && (
                          <Text
                            style={{
                              fontSize: fontSize.price,
                              color: "#181818",
                              marginBottom: 2,
                              textAlign: "center",
                            }}
                          >
                            {includeMRP && (
                              <Text>
                                {mrpTitle}:{" "}
                                {currencyPositionFormatter(item?.mrp, {
                                  showCurrencySymbol: includeCurrency,
                                })}
                              </Text>
                            )}
                            {"  "}
                            {includePrice && (
                              <Text>
                                {priceTitle}:{" "}
                                {currencyPositionFormatter(item?.price, {
                                  showCurrencySymbol: includeCurrency,
                                })}
                              </Text>
                            )}
                          </Text>
                        )}

                        {/* Barcode SVG */}
                        {item.barcodeEncoding && (
                          <Svg
                            viewBox={`0 0 ${labelWidth - barcodeShift} ${barcodeHeight}`}
                            style={{
                              width: labelWidth - barcodeShift,
                              height: barcodeHeight,
                              marginLeft: barcodeShift,
                              marginBottom: 1,
                            }}
                          >
                            <BarcodeBars
                              encoding={item.barcodeEncoding}
                              availableWidth={labelWidth - barcodeShift}
                              y={0}
                              height={barcodeHeight}
                            />
                          </Svg>
                        )}

                        {/* Barcode Number */}
                        <Text
                          style={{
                            fontSize: fontSize.barcode,
                            color: "#181818",
                            fontWeight: 500,
                            textAlign: "center",
                          }}
                        >
                          {item?.barcode}
                        </Text>
                      </View>
                    );
                  })}

                  {/* Fill empty cells in last row */}
                  {rowItems.length < config.cols &&
                    Array(config.cols - rowItems.length)
                      .fill(null)
                      .map((_, idx) => (
                        <View
                          key={`empty-${idx}`}
                          style={{
                            width: config.width,
                            height: config.height,
                          }}
                        />
                      ))}
                </View>
              ))}
            </View>
          </Page>
        );
      })}
    </Document>
  );
};

export default BarcodePdf;
