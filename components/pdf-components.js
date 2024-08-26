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

Font.register({
  family: "Geist",
  fonts: [
    {
      src: "/fonts/geist/Geist-400.ttf",
      fontWeight: 400,
    },
    {
      src: "/fonts/geist/Geist-500.ttf",
      fontWeight: 500,
    },
    {
      src: "/fonts/geist/Geist-600.ttf",
      fontWeight: 600,
    },
    {
      src: "/fonts/geist/Geist-700.ttf",
      fontWeight: 700,
    },
  ],
});

Font.register({
  family: "Devanagari",
  fonts: [
    {
      src: "/fonts/devanagari/NotoSerifDevanagari-400.ttf",
      fontWeight: 400,
    },
    {
      src: "/fonts/devanagari/NotoSerifDevanagari-500.ttf",
      fontWeight: 500,
    },
    {
      src: "/fonts/devanagari/NotoSerifDevanagari-600.ttf",
      fontWeight: 600,
    },
    {
      src: "/fonts/devanagari/NotoSerifDevanagari-700.ttf",
      fontWeight: 700,
    },
  ],
});

const usePDFStyle = () => {
  //page size will be checked and scale will be set accordingly.

  const { invoiceSettings } = useBridgeContext();
  const pageSize = invoiceSettings?.printPageSize || "a4";
  const scale = PDF_SCALE_MAP[pageSize];
  const pdfStyle = StyleSheet.create({
    page: {
      display: "flex",
      flexDirection: "column",
      gap: 18.5 * scale,
      padding: 16 * scale,
    },
    compactPage: {
      display: "flex",
      flexDirection: "column",
      gap: 12.5 * scale,
      padding: 16 * scale,
    },
    title: {
      fontSize: 14 * scale,
      fontWeight: 700,
      color: "#211f26",
      textAlign: "center",
    },
    reportTitle: {
      fontSize: 8 * scale,
      fontWeight: 500,
      fontFamily: "Geist",
    },
    businessLogo: { width: 34 * scale, height: 34 * scale, borderRadius: 4 },
    compactBusinessLogo: {
      width: 24 * scale,
      height: 24 * scale,
      borderRadius: 4,
    },
    karobarLogo: { width: 78 * scale, height: 24 * scale },
    signature: {
      width: 80 * scale,
      height: 50 * scale,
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
      color: "#211f26",
    },
    headingLg: {
      fontSize: 12 * scale,
      fontWeight: 600,
      color: "#211f26",
    },
    headingMd: {
      fontSize: 8 * scale,
      fontWeight: 600,
      color: "#211f26",
    },
    bodyMd: {
      fontSize: 8 * scale,
      fontWeight: 500,
      color: "#211f26",
    },
    bodySm: {
      fontSize: 8 * scale,
      fontWeight: 400,
      color: "#65636d",
    },
    paymentDetailCol: {
      display: "flex",
      flexDirection: "column",
      gap: 4 * scale,
    },
    reportsLabelValueWrapper: {
      display: "flex",
      flexDirection: "column",
      gap: 6 * scale,
      alignItems: "start",
    },
  });
  return { scale, pdfStyle, pageSize };
};

const PDF_SCALE_MAP = {
  a4: 1.4,
  a5: 1,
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

const PDFHeaderSection = () => {
  const { business, invoiceSettings } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow }}>
        {invoiceSettings?.showBusinessLogoOnInvoice && business?.photo && (
          <Image
            style={pdfStyle.businessLogo}
            src={business.photo}
            alt={business?.name}
          />
        )}

        <View style={{ ...pdfStyle.flexCol, gap: 2 * scale }}>
          <PDFHeadingLg>{capitalize(business?.name)}</PDFHeadingLg>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {invoiceSettings?.showPhoneNumberOnInvoice &&
              business?.phoneNumber && (
                <>
                  <PDFBodySm>{business.phoneNumber}</PDFBodySm>
                  <PDFEllipsis />
                </>
              )}
            {invoiceSettings?.showEmailOnInvoice && business?.email && (
              <>
                <PDFBodySm>{business.email}</PDFBodySm>
                <PDFEllipsis />
              </>
            )}
            {invoiceSettings?.showAddressOnInvoice && business?.address && (
              <PDFBodySm>{business.address}</PDFBodySm>
            )}
          </View>
          {invoiceSettings?.showPanNumberOnInvoice &&
            business?.meta?.registrationDetail.number && (
              <View style={pdfStyle.flexRow}>
                <PDFBodySm>Reg. No</PDFBodySm>
                <PDFBodySm>
                  {business?.meta?.registrationDetail.number}
                </PDFBodySm>
              </View>
            )}
        </View>
      </View>
      {!invoiceSettings?.hideKarobarBranding && (
        <View>
          <Image
            style={pdfStyle.karobarLogo}
            src="/img/karobar-branding.png"
            alt="logo of Karobar"
          />
        </View>
      )}
    </View>
  );
};
const PDFCompactHeaderSection = () => {
  const { business, invoiceSettings } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow }}>
        {invoiceSettings?.showBusinessLogoOnInvoice && business?.photo && (
          <Image
            style={pdfStyle.compactBusinessLogo}
            src={business.photo}
            alt={business?.name}
          />
        )}
        <View style={{ ...pdfStyle.flexCol, width: "70%" }}>
          <PDFHeadingLg fontSize={10 * scale}>
            {capitalize(business?.name)}
          </PDFHeadingLg>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {invoiceSettings?.showPhoneNumberOnInvoice &&
              business?.phoneNumber && (
                <>
                  <PDFBodySm fontSize={7 * scale}>
                    {business.phoneNumber}
                  </PDFBodySm>
                  <PDFEllipsis />
                </>
              )}
            {invoiceSettings?.showEmailOnInvoice && business?.email && (
              <>
                <PDFBodySm fontSize={7 * scale}>{business.email}</PDFBodySm>
                <PDFEllipsis />
              </>
            )}
            {invoiceSettings?.showAddressOnInvoice && business?.address && (
              <PDFBodySm fontSize={7 * scale}>{business.address}</PDFBodySm>
            )}
          </View>
        </View>
      </View>
      {!invoiceSettings?.hideKarobarBranding && (
        <View>
          <Image
            style={pdfStyle.karobarLogo}
            src="/img/karobar-branding.png"
            alt="logo of Karobar"
          />
        </View>
      )}
    </View>
  );
};

function getFontFamily(value) {
  // Devanagari Unicode range
  const devanagariRegex = /[\u0900-\u097F]/;

  // Check if the value contains any Devanagari characters
  if (devanagariRegex.test(value)) {
    return "Devanagari";
  } else {
    return "Geist";
  }
}

const PDFTitle = ({ children, fontSize }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.title,
        fontFamily,
        ...(fontSize && {
          fontSize: fontSize,
        }),
      }}
    >
      {children}
    </Text>
  );
};

const PDFHeadingXL = ({ children }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle } = usePDFStyle();
  return <Text style={{ ...pdfStyle.headingXl, fontFamily }}>{children}</Text>;
};

const PDFHeadingLg = ({ children, fontSize }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.headingLg,
        fontFamily,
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

const PDFHeadingMd = ({ children }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle } = usePDFStyle();
  return <Text style={{ ...pdfStyle.headingMd, fontFamily }}>{children}</Text>;
};

const PDFBodyMd = ({ children }) => {
  const { pdfStyle } = usePDFStyle();
  const fontFamily = getFontFamily(children);
  return <Text style={{ ...pdfStyle.bodyMd, fontFamily }}>{children}</Text>;
};
const PDFBodyNormal = ({ children, fontSize }) => {
  const { pdfStyle } = usePDFStyle();
  const fontFamily = getFontFamily(children);
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        color: "#211f26",
        fontFamily,
        ...(fontSize && {
          fontSize: fontSize,
        }),
      }}
    >
      {children}
    </Text>
  );
};
const PDFBodySm = ({ children, fontSize }) => {
  const { pdfStyle } = usePDFStyle();
  const fontFamily = getFontFamily(children);
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        fontFamily,
        ...(fontSize && {
          fontSize: fontSize,
        }),
      }}
    >
      {children}
    </Text>
  );
};

const PDFTable = ({ children }) => {
  return (
    <View
      style={{
        width: "100%",
        borderRadius: 8,
        overflow: "hidden",
        borderColor: "whitesmoke",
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
        borderColor: "#E6E3E9",
        borderWidth: 1,
        zIndex: "100",
      }}
    >
      {children}
    </View>
  );
};

const PDFTableRow = ({ children }) => {
  return (
    <View
      style={{
        display: "flex",
        flexDirection: "row",
        border: 0,
      }}
    >
      {children}
    </View>
  );
};

const PDFTableHead = ({ children, flexValue = 1 }) => {
  const { pdfStyle } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        backgroundColor: "#faf9fb",
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          text: "#65636D",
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
  color,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        flexBasis: flexBasis,
        padding: 8,
        backgroundColor: backgroundColor,
        borderColor: "#E6E3E9",
        borderRightWidth: borderRightWidth,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodyMd,
          color: color,
          fontSize: 7 * scale,
          textAlign: textAlign,
        }}
      >
        {children}
      </Text>
    </View>
  );
};

const PDFTableCell = ({ children, flexValue = 1 }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderColor: "whitesmoke",
        borderLeftWidth: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopWidth: 0.5,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          color: "#211F26",
          fontFamily,
        }}
      >
        {children}
      </Text>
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
  const fontFamily = getFontFamily(children);
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View
      style={{
        flex: flexValue,
        padding: 8,
        flexBasis: flexBasis,
        borderColor: "#E6E3E9",
        borderLeftWidth: 0,
        borderRightWidth: borderRightWidth,
        borderBottomWidth: 0,
        borderTopWidth: 0.5,
      }}
    >
      <Text
        style={{
          ...pdfStyle.bodySm,
          color: "#211F26",
          fontSize: 7 * scale,
          textAlign: textAlign,
          fontFamily,
        }}
      >
        {children}
      </Text>
    </View>
  );
};
const PDFInvoiceTableSubcell = ({ children }) => {
  const fontFamily = getFontFamily(children);
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <Text
      style={{
        ...pdfStyle.bodySm,
        color: "#65636D",
        fontSize: 5 * scale,
        fontFamily,
      }}
    >
      {children}
    </Text>
  );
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
  PDFBodySm,
  PDFTable,
  PDFInvoiceTable,
  PDFInvoiceTableHead,
  PDFTableRow,
  PDFTableHead,
  PDFTableCell,
  PDFInvoiceTableCell,
  PDFInvoiceTableSubcell,
  PDFCompactHeaderSection,
  PDFBodyNormal,
};
