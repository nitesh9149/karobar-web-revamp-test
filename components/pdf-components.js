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
      src: "/fonts/Geist-Regular.ttf",
      fontWeight: 400,
    },
    {
      src: "/fonts/Geist-SemiBold.ttf",
      fontWeight: 600,
    },
    {
      src: "/fonts/Geist-Bold.ttf",
      fontWeight: 700,
    },
  ],
});

const PDFStyleFn = () => {
  //page size will be checked and scale will be set accordingly.
  const { invoiceSettings } = useBridgeContext();
  const scale = PDF_SCALE_MAP[invoiceSettings?.printPageSize || "a4"];
  console.log("sca", scale);
  return StyleSheet.create({
    page: {
      display: "flex",
      flexDirection: "column",
      gap: 18.5 * scale,
      padding: 16 * scale,
    },
    title: {
      fontSize: 14 * scale,
      fontWeight: 700,
      color: "#211f26",
      textAlign: "center",
      fontFamily: "Geist",
    },
    businessLogo: { width: 34 * scale, height: 34 * scale, borderRadius: 4 },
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
      fontFamily: "Geist",
    },
    headingLg: {
      fontSize: 12 * scale,
      fontWeight: 600,
      color: "#211f26",
      fontFamily: "Geist",
    },
    headingMd: {
      fontSize: 8 * scale,
      fontWeight: 600,
      color: "#211f26",
      fontFamily: "Geist",
    },
    bodyMd: {
      fontSize: 6 * scale,
      fontWeight: 400,
      color: "#65636d",
      fontFamily: "Geist",
    },
    paymentDetailCol: {
      display: "flex",
      flexDirection: "column",
      gap: 6 * scale,
    },
  });
};

const PDF_SCALE_MAP = {
  a4: 1.5,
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
  const pdfStyle = PDFStyleFn();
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
        <View style={{ ...pdfStyle.flexCol }}>
          <Text style={pdfStyle.headingLg}>{capitalize(business?.name)}</Text>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {invoiceSettings?.showPhoneNumberOnInvoice &&
              business?.phoneNumber && (
                <>
                  <Text style={pdfStyle.bodyMd}>{business.phoneNumber}</Text>
                  <PDFEllipsis />
                </>
              )}
            {invoiceSettings?.showEmailOnInvoice && business?.email && (
              <>
                <Text style={pdfStyle.bodyMd}>{business.email}</Text>
                <PDFEllipsis />
              </>
            )}
            {invoiceSettings?.showAddressOnInvoice && business?.address && (
              <Text style={pdfStyle.bodyMd}>{business.address}</Text>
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

export { PDFStyleFn, PDF_SCALE_MAP, PDFHeaderSection };
