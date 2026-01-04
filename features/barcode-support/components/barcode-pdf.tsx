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
} from "@react-pdf/renderer";

// A4 dimensions in points
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

// mm to points conversion factor
const MM_TO_PT = 2.834645669;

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
    pageWidth?: number;
    pageHeight?: number;
  }
> = {
  "65_labels": {
    width: 38 * MM_TO_PT,
    height: 21 * MM_TO_PT,
    cols: 5,
    rows: 13,
    fontScale: 0.6,
    barcodeHeight: 22,
    padding: 3,
  },
  "48_labels": {
    width: 48 * MM_TO_PT,
    height: 24 * MM_TO_PT,
    cols: 4,
    rows: 12,
    fontScale: 0.75,
    barcodeHeight: 28,
    padding: 4,
  },
  "24_labels": {
    width: 64 * MM_TO_PT,
    height: 34 * MM_TO_PT,
    cols: 3,
    rows: 8,
    fontScale: 1,
    barcodeHeight: 40,
    padding: 5,
  },
  "12_labels": {
    width: 100 * MM_TO_PT,
    height: 44 * MM_TO_PT,
    cols: 2,
    rows: 6,
    fontScale: 1.2,
    barcodeHeight: 55,
    padding: 6,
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
    pageWidth: 100 * MM_TO_PT,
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
    pageWidth: 76 * MM_TO_PT,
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

const BarcodePdf = () => {
  const {
    selectedPaperSize,
    items,
    business,
    includeOptions,
    currencyPositionFormatter,
  } = useBridgeContext();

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

  // Calculate spacing to distribute labels evenly
  const totalLabelsWidth = config.cols * config.width;
  const horizontalGap = isLabelPrinter
    ? 0
    : (pageWidth - totalLabelsWidth) / (config.cols + 1);

  const totalLabelsHeight = config.rows * config.height;
  const verticalGap = isLabelPrinter
    ? 0
    : (pageHeight - totalLabelsHeight) / (config.rows + 1);

  // Generate barcode encoding data for all items and repeat based on quantity
  // Using react-pdf's SVG components for crisp vector rendering
  const itemsWithBarcodes = items?.flatMap((item) => {
    const quantity = item.quantity || 1;
    return Array(quantity)
      .fill(null)
      .map(() => ({
        ...item,
        barcodeEncoding: generateBarcodeEncoding(item?.barcode),
      }));
  });

  // Split items into pages
  const labelsPerPage = config.cols * config.rows;
  const pages = [];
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

  return (
    <Document>
      {pages.map((pageItems, pageIndex) => {
        // Split page items into rows
        const rows = [];
        for (let i = 0; i < pageItems.length; i += config.cols) {
          rows.push(pageItems.slice(i, i + config.cols));
        }

        return (
          <Page key={pageIndex} size={getPageSize()} style={styles.page}>
            <View
              style={{
                paddingTop: verticalGap,
                paddingLeft: horizontalGap,
                paddingRight: horizontalGap,
                paddingBottom: verticalGap,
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
                  {rowItems.map((item, colIndex) => (
                    <View
                      key={colIndex}
                      style={{
                        width: config.width,
                        height: config.height,
                        border: isLabelPrinter ? "none" : "1px solid #CCC",
                        padding: config.padding,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {/* Business Name */}
                      {includeBusinessName && (
                        <Text
                          style={{
                            color: "#181818",
                            fontSize: 8 * config.fontScale,
                            marginBottom: 1,
                            textAlign: "center",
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
                            fontSize: 9 * config.fontScale,
                            fontWeight: "500",
                            marginBottom: 2,
                            textAlign: "center",
                          }}
                        >
                          {item?.name}
                        </Text>
                      )}

                      {/* Price Info */}
                      <Text
                        style={{
                          fontSize: 7 * config.fontScale,
                          color: "#181818",
                          marginBottom: 2,
                          textAlign: "center",
                        }}
                      >
                        {includeMRP && (
                          <Text>
                            MRP:{" "}
                            {currencyPositionFormatter(item?.mrp, {
                              showCurrencySymbol: includeCurrency,
                            })}
                          </Text>
                        )}
                        {"  "}
                        {includePrice && (
                          <Text>
                            PRICE:{" "}
                            {currencyPositionFormatter(item?.price, {
                              showCurrencySymbol: includeCurrency,
                            })}
                          </Text>
                        )}
                      </Text>

                      {/* Barcode SVG - Vector rendering for crisp output */}
                      {item.barcodeEncoding && (
                        <Svg
                          viewBox={`0 0 ${item.barcodeEncoding.width} ${item.barcodeEncoding.height}`}
                          style={{
                            width: config.width - config.padding * 2,
                            height: config.barcodeHeight,
                            marginBottom: 1,
                          }}
                        >
                          {item.barcodeEncoding.bars.map((bar, barIndex) => (
                            <Rect
                              key={barIndex}
                              x={bar.x}
                              y={0}
                              width={bar.width}
                              height={item.barcodeEncoding.height}
                              fill="#000000"
                            />
                          ))}
                        </Svg>
                      )}

                      {/* Barcode Number */}
                      <Text
                        style={{
                          fontSize: 10 * config.fontScale,
                          color: "#181818",
                          fontWeight: "500",
                          textAlign: "center",
                        }}
                      >
                        {item?.barcode}
                      </Text>
                    </View>
                  ))}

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
