import { region } from "@/config/region";
import { useBridgeContext } from "@/context/bridge-context";
import { capitalize } from "@/utils";
import {
  Circle,
  Font,
  Image,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";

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

const usePDFStyle = () => {
  const { invoiceSettings } = useBridgeContext();
  const pageSize = invoiceSettings?.printPageSize || "a4";
  const scale = PDF_SCALE_MAP[pageSize];
  const thermalPaddingX = pageSize === "inch2" ? 4 : 7;
  const pdfStyle = StyleSheet.create({
    page: {
      fontFamily: region.pdfFontName,
      display: "flex",
      flexDirection: "column",
      gap: 18.5 * scale,
      padding: 16 * scale,
    },
    compactPage: {
      fontFamily: region.pdfFontName,
      display: "flex",
      flexDirection: "column",
      gap: 12.5 * scale,
      padding: 16 * scale,
    },
    thermalPage: {
      display: "flex",
      flexDirection: "column",
      fontFamily: region.pdfFontName,
      gap: 2 * scale,
      paddingLeft: thermalPaddingX * scale,
      paddingRight: thermalPaddingX * scale,
      paddingBottom: 10 * scale,
      paddingTop: 10 * scale,
    },
    title: {
      fontSize: 14 * scale,
      fontWeight: 700,
      color: "#000000",
      textAlign: "center",
    },
    reportTitle: {
      fontSize: 8 * scale,
      fontWeight: 500,
    },
    businessLogo: {
      width: 34 * scale,
      height: 34 * scale,
      borderRadius: 4,
    },
    compactBusinessLogo: {
      width: 28 * scale,
      height: 28 * scale,
      borderRadius: 4,
    },
    karobarLogo: {
      width: 74 * scale,
      height: 20 * scale,
      objectFit: "contain",
    },
    compactKarobarLogo: {
      width: 63 * scale,
      height: 20 * scale,
      objectFit: "contain",
    },
    qr: {
      width: 90 * scale,
      height: 80 * scale,
      objectFit: "contain",
    },
    thermalKarobarLogo: {
      width: 33 * scale,
      height: 10 * scale,
      objectFit: "contain",
    },
    signature: {
      width: 80 * scale,
      height: 50 * scale,
      objectFit: "contain",
    },
    thermalSignature: {
      width: 50 * scale,
      height: 30 * scale,
      objectFit: "contain",
    },
    justifyBetween: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    flexCol: {
      display: "flex",
      flexDirection: "column",
      gap: 4 * scale,
    },
    flexRow: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: 6 * scale,
    },
    headingXl: {
      fontSize: 10 * scale,
      fontWeight: 700,
      color: "#000000",
    },
    headingLg: {
      fontSize: 12 * scale,
      fontWeight: 600,
      color: "#000000",
    },
    headingMd: {
      fontSize: 8.5 * scale,
      fontWeight: 600,
      color: "#000000",
    },
    bodyMd: {
      fontSize: 8.5 * scale,
      fontWeight: 500,
      color: "#000000",
    },
    bodySm: {
      fontSize: 8.5 * scale,
      fontWeight: 400,
      color: "#000000",
    },
    paymentDetailCol: {
      display: "flex",
      flexDirection: "column",
      gap: 4 * scale,
    },
    reportsLabelValueWrapper: {
      display: "flex",
      flexDirection: "column",
      gap: 3 * scale,
      alignItems: "flex-start",
      maxWidth: "48%",
    },
  });
  return { scale, pdfStyle, pageSize };
};

const PDF_SCALE_MAP = {
  a4: 1.4,
  a5: 1,
  inch2: 1.3,
  inch3: 1.5,
  inch4: 1.8,
};

const PDFEllipsis = () => {
  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width="2"
      height="3"
      viewBox="0 0 2 3"
      fill="none"
    >
      <Circle cx="0.92582" cy="1.59364" r="0.841683" fill="#C3C3C3" />
    </Svg>
  );
};

const PDFHeaderSection = ({ showAll = false }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const { t, business, invoiceSettings } = useBridgeContext();
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow }}>
        {(showAll || invoiceSettings?.showBusinessLogoOnInvoice) &&
          business?.photo && (
            <Image
              src={{
                uri: business?.photo,
                method: "GET",
                headers:
                  process.env.NEXT_PUBLIC_API_URL ===
                  "https://revamp-migration.karobarapp.com/api/v3"
                    ? {}
                    : { "Cache-Control": "no-cache" },
                body: "",
              }}
              style={{
                ...pdfStyle.businessLogo,
                width: "auto",
                maxWidth: 60 * scale,
                height: 34 * scale,
                borderRadius: 4,
                objectFit: "contain",
              }}
              alt={business?.name}
            />
          )}

        <View style={{ ...pdfStyle.flexCol, gap: 2 * scale, width: "68%" }}>
          <PDFHeadingLg>{capitalize(business?.name)}</PDFHeadingLg>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {(showAll || invoiceSettings?.showPhoneNumberOnInvoice) &&
              business?.phoneNumber && (
                <>
                  <PDFBodySm>{business.phoneNumber}</PDFBodySm>
                </>
              )}
            {(showAll || invoiceSettings?.showEmailOnInvoice) &&
              business?.email && (
                <>
                  <PDFEllipsis />
                  <PDFBodySm>{business.email}</PDFBodySm>
                </>
              )}
            {(showAll || invoiceSettings?.showAddressOnInvoice) &&
              business?.address && (
                <>
                  <PDFEllipsis />
                  <PDFBodySm>{business.address}</PDFBodySm>
                </>
              )}
          </View>
          {(showAll || invoiceSettings?.showPanNumberOnInvoice) &&
            business?.meta?.registrationDetail.number && (
              <View style={pdfStyle.flexRow}>
                <PDFBodySm>{t("regNo")}:</PDFBodySm>
                <PDFBodySm>
                  {business?.meta?.registrationDetail.number}
                </PDFBodySm>
              </View>
            )}
        </View>
      </View>
      {!invoiceSettings.hideKarobarBranding && (
        <View>
          <Image
            style={pdfStyle.karobarLogo}
            src={`/region/${process.env.NEXT_PUBLIC_REGION}/img/logo-light.png`}
            alt={`logo of ${region.appName}`}
          />
        </View>
      )}
    </View>
  );
};
const PDFCompactHeaderSection = () => {
  const { t, business, invoiceSettings } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow }}>
        {invoiceSettings?.showBusinessLogoOnInvoice && business?.photo && (
          <Image
            style={pdfStyle.compactBusinessLogo}
            src={{
              uri: business?.photo,
              method: "GET",
              headers:
                process.env.NEXT_PUBLIC_API_URL ===
                "https://revamp-migration.karobarapp.com/api/v3"
                  ? {}
                  : { "Cache-Control": "no-cache" },
              body: "",
            }}
            alt={business?.name}
          />
        )}
        <View style={{ ...pdfStyle.flexCol, gap: 1 * scale, width: "70%" }}>
          <PDFHeadingLg fontSize={10 * scale}>
            {capitalize(business?.name)}
          </PDFHeadingLg>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {invoiceSettings?.showPhoneNumberOnInvoice &&
              business?.phoneNumber && (
                <>
                  <PDFBodySmCompact>{business.phoneNumber}</PDFBodySmCompact>
                  <PDFEllipsis />
                </>
              )}
            {invoiceSettings?.showEmailOnInvoice && business?.email && (
              <>
                <PDFBodySmCompact>{business.email}</PDFBodySmCompact>
                <PDFEllipsis />
              </>
            )}
            {invoiceSettings?.showAddressOnInvoice && business?.address && (
              <PDFBodySmCompact>{business.address}</PDFBodySmCompact>
            )}
          </View>
          {invoiceSettings?.showPanNumberOnInvoice &&
            business?.meta?.registrationDetail.number && (
              <View style={pdfStyle.flexRow}>
                <PDFBodySmCompact>{t("regNo")}:</PDFBodySmCompact>
                <PDFBodySmCompact>
                  {business?.meta?.registrationDetail.number}
                </PDFBodySmCompact>
              </View>
            )}
        </View>
      </View>
      {!invoiceSettings?.hideKarobarBranding && (
        <View>
          <Image
            style={pdfStyle.compactKarobarLogo}
            src={`/region/${process.env.NEXT_PUBLIC_REGION}/img/logo-light.png`}
            alt={`logo of ${region.appName}`}
          />
        </View>
      )}
    </View>
  );
};

const PDFThermalHeaderSection = () => {
  const { t, business, invoiceSettings } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        alignItems: "center",
        marginBottom: 2 * scale,
      }}
    >
      <View style={{ ...pdfStyle.flexCol, alignItems: "center" }}>
        <View
          style={{ ...pdfStyle.flexCol, alignItems: "center", gap: 2 * scale }}
        >
          <PDFHeadingLgThermal fontSize={7 * scale}>
            {capitalize(business?.name)}
          </PDFHeadingLgThermal>
          {invoiceSettings?.showAddressOnInvoice && business?.address && (
            <PDFBodySmThermal>{business.address}</PDFBodySmThermal>
          )}
          <View
            style={{
              ...pdfStyle.flexRow,
              alignItems: "center",
              justifyContent: "center",
              gap: 1 * scale,
              flexWrap: "wrap",
            }}
          >
            {invoiceSettings?.showPhoneNumberOnInvoice &&
              business?.phoneNumber && (
                <>
                  <PDFBodySmThermal>{business.phoneNumber}</PDFBodySmThermal>
                  {invoiceSettings?.showEmailOnInvoice && business?.email && (
                    <PDFBodySmThermal>|</PDFBodySmThermal>
                  )}
                </>
              )}

            {invoiceSettings?.showEmailOnInvoice && business?.email && (
              <>
                <PDFBodySmThermal>{business.email}</PDFBodySmThermal>
              </>
            )}
          </View>

          {invoiceSettings?.showPanNumberOnInvoice &&
            business?.meta?.registrationDetail.number && (
              <View
                style={{
                  ...pdfStyle.flexRow,
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: 1 * scale,
                }}
              >
                <PDFBodySmThermal>{t("regNo")}:</PDFBodySmThermal>
                <PDFBodySmThermal>
                  {business?.meta?.registrationDetail.number
                    .toString()
                    .split("")}
                </PDFBodySmThermal>
              </View>
            )}
        </View>
      </View>
      {/* {!invoiceSettings?.hideKarobarBranding && (
        <View>
          <Image
            style={pdfStyle.compactKarobarLogo}
            src="/img/karobar-branding.png"
            alt="logo of Karobar"
          />
        </View>
      )} */}
    </View>
  );
};

const PDFTitle = ({ children, fontSize, color }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.title,
        ...(fontSize && {
          fontSize: fontSize,
        }),
        ...(color && {
          color: color,
        }),
      }}
    >
      {children}
    </Text>
  );
};

const PDFHeadingXL = ({ children }) => {
  const { pdfStyle } = usePDFStyle();
  return <Text style={{ ...pdfStyle.headingXl }}>{children}</Text>;
};

const PDFHeadingLg = ({ children, fontSize }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.headingLg,
        width: "65%",
        ...(fontSize && {
          fontSize: fontSize,
        }),
      }}
    >
      {children}
    </Text>
  );
};
const PDFHeadingLgThermal = ({ children, fontSize }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.headingLg,
        ...(fontSize && {
          fontSize: fontSize,
        }),
        color: "black",
      }}
    >
      {children}
    </Text>
  );
};

const PDFHeadingMd = ({ children, fontSize, color }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.headingMd,
        ...(fontSize && {
          fontSize: fontSize,
        }),
        ...(color && {
          color: color,
        }),
      }}
    >
      {children}
    </Text>
  );
};

const PDFBodyMd = ({ children }) => {
  const { pdfStyle } = usePDFStyle();
  return <Text style={{ ...pdfStyle.bodyMd }}>{children}</Text>;
};

const PDFBodyMdCompact = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text style={{ ...pdfStyle.bodyMd, fontSize: 7 * scale }}>{children}</Text>
  );
};

const PDFBodyNormal = ({ children }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
      }}
    >
      {children}
    </Text>
  );
};
const PDFBodyNormalCompact = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontSize: 7 * scale,
      }}
    >
      {children}
    </Text>
  );
};
const PDFBodyMdThermal = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodyMd,
        fontSize: 6 * scale,
        color: "black",
        fontWeight: 400,
      }}
    >
      {children}
    </Text>
  );
};
const PDFBodySm = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontSize: 8 * scale,
      }}
    >
      {children}
    </Text>
  );
};
const PDFBodySmCompact = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontSize: 7 * scale,
      }}
    >
      {children}
    </Text>
  );
};

const PDFBodySmThermal = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontSize: 6 * scale,
        color: "black",
      }}
    >
      {children}
    </Text>
  );
};

const DottedLine = () => {
  const { scale } = usePDFStyle();
  return (
    <Text
      style={{
        width: "100%",
        borderTop: "0.5px dashed black",
        marginTop: 2 * scale,
        marginBottom: 2 * scale,
      }}
    ></Text>
  );
};

const PDFTable = ({ children }) => {
  return (
    <View
      style={{
        width: "100%",
        borderRadius: 8,
        overflow: "hidden",
        borderColor: "#65636d",
        borderWidth: 1,
        zIndex: "100",
      }}
    >
      {children}
    </View>
  );
};
const PDFInvoiceTable = ({ children }) => {
  return (
    <View
      style={{
        width: "100%",
        borderRadius: 0,
        overflow: "hidden",
        borderColor: "#65636d",
        borderWidth: 1,
        zIndex: "100",
      }}
    >
      {children}
    </View>
  );
};

const PDFTableRow = ({ children, className }) => {
  return (
    <View
      wrap={false}
      style={{
        display: "flex",
        flexDirection: "row",
        overflow: "hidden",
        border: 0,
        ...className,
      }}
    >
      {children}
    </View>
  );
};

const PDFTableHeaderRow = ({ children }) => {
  return (
    <View
      style={{
        display: "flex",
        flexDirection: "row",
        overflow: "hidden",
        backgroundColor: "#FAF9FB",
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        border: 0,
      }}
    >
      {children}
    </View>
  );
};

const PDFTableHead = ({ children, flexValue = 1, flexBasis }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 8,
        paddingVertical: 6,
        ...(flexBasis && {
          flexBasis: flexBasis,
        }),
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          fontSize: 6.4 * scale,
          text: "#000000",
        }}
      >
        {children}
      </Text>
    </View>
  );
};
const PDFInvoiceTableHead = ({
  children,
  flexBasis = "17%",
  flexValue = 1,
  textAlign = "center",
  backgroundColor,
  borderRightWidth = 1,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        flexBasis: flexBasis,
        padding: 8,
        backgroundColor: backgroundColor,
        borderColor: "#65636d",
        borderRightWidth: borderRightWidth,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          color: "#ffffff",
          fontSize: 8 * scale,
          textAlign: textAlign,
        }}
      >
        {children}
      </Text>
    </View>
  );
};
const PDFInvoiceTableHeadCompact = ({
  children,
  flexBasis = "17%",
  flexValue = 1,
  textAlign = "center",
  borderRightWidth = 1,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        flexBasis: flexBasis,
        padding: 6,
        backgroundColor: "#FAF9FB",
        borderColor: "#65636d",
        borderRightWidth: borderRightWidth,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          fontSize: 7 * scale,
          textAlign: textAlign,
        }}
      >
        {children}
      </Text>
    </View>
  );
};

const PDFInvoiceTableHeadThermal = ({
  children,
  flexBasis = "20%",
  flexValue = 1,
  textAlign = "center",
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        flexBasis: flexBasis,
        paddingTop: 4,
        paddingBottom: 4,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          fontSize: 6 * scale,
          textAlign: textAlign,
          color: "black",
        }}
      >
        {children}
      </Text>
    </View>
  );
};

const PDFTableCell = ({
  children = "",
  flexValue = 1,
  flexBasis,
  borderTopWidth = 0.5,
  textPaddingLeft = 0,
  fontWeight = 400,
  charWidth = 18,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  // const character = Array.isArray(children)
  //   ? children.join("")
  //   : String(children);
  // const devanagariRegex = /[\u0900-\u097F]/;

  // const text = devanagariRegex.test(character)
  //   ? insertSpacesEvery(character, charWidth)
  //   : character?.split("");
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderColor: "#65636d",
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopWidth: borderTopWidth,
        ...(flexBasis && {
          flexBasis: flexBasis,
        }),
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          fontSize: 6.4 * scale,
          fontWeight,
          paddingLeft: textPaddingLeft,
        }}
      >
        {children}
      </Text>
    </View>
  );
};

function lineBreakForNonSpacedCharacter(character, charWidth = 15) {
  console.log(character);
  // This regex checks for bangla, nepali and emoji characters
  const regex = /[\u0900-\u097F\u0980-\u09FF\u{1F000}-\u{1FAFF}]/u;

  const text = regex.test(character)
    ? insertSpacesEvery(character, charWidth)
    : character?.split("");
  return text;
}

// insert space in character every interval given, for solving overflow  issue
function insertSpacesEvery(character, interval = 15) {
  return character?.match(new RegExp(`.{1,${interval}}`, "g")).join("\n");
}

const PDFTableCellItem = ({
  children,
  flexValue = 1,
  flexBasis,
  textPaddingLeft = 0,
  fontWeight = 400,
}) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 8,
        paddingVertical: 1,
        borderColor: "#65636d",
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopWidth: 0,
        ...(flexBasis && {
          flexBasis: flexBasis,
        }),
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          fontSize: 6.4 * scale,
          fontWeight,
          paddingTop: 2,
          paddingBottom: 2,
        }}
      >
        {children}
      </Text>
    </View>
  );
};
const PDFRemarksTableCell = ({
  children,
  flexValue = 1,
  flexBasis,
  fontWeight = 400,
}) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderColor: "#65636d",
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopWidth: 0,
        ...(flexBasis && {
          flexBasis: flexBasis,
        }),
      }}
    >
      <View
        style={{
          ...pdfStyle.flexRow,
          gap: 4,
          alignItems: "flex-start",
        }}
      >
        <Text
          style={{
            ...pdfStyle.bodySm,
            fontSize: 6.4 * scale,
            fontWeight: 500,
          }}
        >
          {t("remarks")}:{" "}
        </Text>
        <Text
          style={{
            ...pdfStyle.bodySm,
            fontSize: 6.4 * scale,
            flexShrink: 0,
            paddingRight: 30 * scale,
            fontWeight,
          }}
        >
          {children}
        </Text>
      </View>
    </View>
  );
};
const PDFInvoiceTableCell = ({
  children,
  flexBasis = "17%",
  flexValue = 1,
  borderRightWidth = 1,
  textAlign = "center",
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        padding: 8,
        flexBasis: flexBasis,
        borderColor: "#65636d",
        borderLeftWidth: 0,
        borderRightWidth: borderRightWidth,
        borderBottomWidth: 0,
        borderTopWidth: 0.5,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          fontSize: 8 * scale,
          textAlign: textAlign,
        }}
      >
        {children}
      </Text>
    </View>
  );
};
const PDFInvoiceTableCellCompact = ({
  children,
  flexBasis = "17%",
  flexValue = 1,
  borderRightWidth = 1,
  textAlign = "center",
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        padding: 6,
        flexBasis: flexBasis,
        borderColor: "#65636d",
        borderLeftWidth: 0,
        borderRightWidth: borderRightWidth,
        borderBottomWidth: 0,
        borderTopWidth: 0.5,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          fontSize: 7 * scale,
          textAlign: textAlign,
        }}
      >
        {children}
      </Text>
    </View>
  );
};

const PDFInvoiceTableCellThermal = ({
  children,
  flexBasis = "20%",
  flexValue = 1,
  textAlign = "center",
  hasSubCell = false,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <>
      {hasSubCell ? (
        <View
          style={{
            flex: flexValue,
            paddingTop: 4,
            paddingBottom: 4,
            flexBasis: flexBasis,
            flexDirection: "column",
          }}
        >
          {children}
        </View>
      ) : (
        <View
          style={{
            flex: flexValue,
            paddingTop: 4,
            paddingBottom: 4,
            flexBasis: flexBasis,
          }}
        >
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 5.5 * scale,
              fontWeight: 400,
              textAlign: textAlign,
              color: "black",
            }}
          >
            {children}
          </Text>
        </View>
      )}{" "}
    </>
  );
};
const PDFInvoiceTableSubcell = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontSize: 5.5 * scale,
      }}
    >
      {children}
    </Text>
  );
};

const PDFInvoiceTableSubcellThermal = ({ children }) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        color: "black",
        fontSize: 4 * scale,
      }}
    >
      {children}
    </Text>
  );
};

const PDFReportTitle = ({ children }) => {
  const { pdfStyle } = usePDFStyle();
  return <Text style={{ ...pdfStyle.reportTitle }}>{children}</Text>;
};

const PDF_FALLBACK_TEXT = "---";

export {
  usePDFStyle,
  PDF_SCALE_MAP,
  PDF_FALLBACK_TEXT,
  PDFEllipsis,
  PDFHeaderSection,
  PDFTitle,
  PDFHeadingLg,
  PDFHeadingMd,
  PDFHeadingXL,
  PDFBodyMd,
  PDFBodyMdCompact,
  PDFBodySm,
  PDFTable,
  PDFInvoiceTable,
  PDFInvoiceTableHead,
  PDFTableRow,
  PDFTableHeaderRow,
  PDFTableHead,
  PDFTableCell,
  PDFInvoiceTableCell,
  PDFInvoiceTableSubcell,
  PDFCompactHeaderSection,
  PDFThermalHeaderSection,
  PDFBodyNormal,
  PDFBodySmCompact,
  PDFBodyNormalCompact,
  PDFInvoiceTableHeadCompact,
  PDFInvoiceTableCellCompact,
  PDFReportTitle,
  DottedLine,
  PDFBodySmThermal,
  PDFBodyMdThermal,
  PDFInvoiceTableHeadThermal,
  PDFInvoiceTableCellThermal,
  PDFHeadingLgThermal,
  PDFInvoiceTableSubcellThermal,
  PDFRemarksTableCell,
  PDFTableCellItem,
  insertSpacesEvery,
  lineBreakForNonSpacedCharacter,
};
