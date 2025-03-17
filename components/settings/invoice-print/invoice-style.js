import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BodyMd,
  BodySm,
  BodyXs,
  HeadingLg,
  HeadingMd,
  HeadingSm,
} from "@/components/ui/typography";
import Image from "next/image";
import React from "react";

const InvoiceStyleStandard = ({ currentColor }) => {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <figure className="relative w-[70px] h-[70px]">
            <Image fill src="/img/hamro-pasal.png" alt="Hamro Pasal" />
          </figure>
          <div className="flex flex-col gap-[2px]">
            <HeadingMd className="text-[#211f26]">Hamro Pasal</HeadingMd>
            <div className="flex flex-wrap items-center gap-2">
              <BodyMd className="text-[#65636d] text-14">
                +977 9812345678
              </BodyMd>
              <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
              <BodyMd className="text-[#65636d] text-14">
                hamropasal@gmail.com
              </BodyMd>
              <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
              <BodyMd className="text-[#65636d] text-14">
                Kathmandu, Nepal
              </BodyMd>
            </div>
            <BodyMd className="text-[#65636d] text-14">Reg No. 12342343</BodyMd>
          </div>
        </div>
        <figure className="relative w-[115px] aspect-[141/44]">
          <Image
            fill
            className="object-contain"
            src="/region/nepal/karobar-light.png"
            alt="logo of Karobar"
          />
        </figure>
      </div>
      <HeadingLg className="text-center text-[#211f26]">
        SALES INVOICE
      </HeadingLg>
      <div className="flex justify-between">
        <div className="flex">
          <div>
            <BodySm className="text-[#65636D] w-[90px] mb-2">Party:</BodySm>
            <BodySm className="text-[#65636D] w-[90px] mb-2">Address:</BodySm>
            <BodySm className="text-[#65636D] w-[90px]">Phone No.</BodySm>
          </div>
          <div>
            <BodySm className="font-medium mb-2 text-[#211F26]">
              Ram Karki
            </BodySm>
            <BodySm className="font-medium mb-2 text-[#211F26]">
              9812345678
            </BodySm>
            <BodySm className="font-medium text-[#211F26]">
              Kathmandu, Nepal
            </BodySm>
          </div>
        </div>
        <div className="flex">
          <div>
            <BodySm className="text-[#65636D] w-[120px] mb-2">
              Invoice No.
            </BodySm>
            <BodySm className="text-[#65636D] w-[120px] mb-2">
              Invoice Date
            </BodySm>
            <BodySm className="text-[#65636D] w-[120px] mb-2">
              Payment Mode:
            </BodySm>
            <BodySm className="text-[#65636D] w-[120px]">Due Date</BodySm>
          </div>
          <div>
            <BodySm className="font-medium mb-2 text-[#211F26]">
              #INV0001
            </BodySm>
            <BodySm className="font-medium mb-2 text-[#211F26]">
              Sep 24, 2023
            </BodySm>
            <BodySm className="font-medium text-[#211F26] mb-2">Cash</BodySm>
            <BodySm className="font-medium text-[#211F26]">Sep 30, 2023</BodySm>
          </div>
        </div>
      </div>
      <Table containerClassName="rounded-none border-[#1C0037] border-opacity-10">
        <TableHeader>
          <TableRow className="pointer-events-none">
            <TableHead
              className="border-r text-center py-2 h-10 text-14 border-[#1C0037] border-opacity-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              S.N
            </TableHead>
            <TableHead
              className="border-r py-2 h-10 text-14 border-[#1C0037] border-opacity-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              Name
            </TableHead>
            <TableHead
              className="border-r text-center py-2 h-10 text-14 border-[#1C0037] border-opacity-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              Quantity
            </TableHead>
            <TableHead
              className="border-r text-right py-2 h-10 text-14 border-[#1C0037] border-opacity-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              Rate
            </TableHead>
            <TableHead
              className="border-r text-center py-2 h-10 text-14 border-[#1C0037] border-opacity-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              Discount
            </TableHead>
            <TableHead
              className="py-2 text-right text-14 h-10 text-white"
              style={{ backgroundColor: currentColor }}
            >
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sampleInvoiceData.map((item, index) => {
            return (
              <TableRow
                key={index}
                className="border-[#1C0037] border-opacity-10"
              >
                <TableCell className="border-r text-center py-2 border-[#1C0037] border-opacity-10 bg-white text-[#211f26]">
                  {index + 1}
                </TableCell>
                <TableCell className="border-r py-2 border-[#1C0037] border-opacity-10 bg-white text-[#211f26]">
                  {item.itemName}
                </TableCell>
                <TableCell className="border-r text-center py-2 border-[#1C0037] border-opacity-10 bg-white text-[#211f26]">
                  {item?.quantity}
                </TableCell>
                <TableCell className="border-r text-right py-2 border-[#1C0037] border-opacity-10 bg-white text-[#211f26]">
                  {item.rate}
                </TableCell>
                <TableCell className="border-r text-center py-2 border-[#1C0037] border-opacity-10 bg-white text-[#211f26]">
                  {item.discountAmount} {"  "}
                  <span className="text-[#65636d] text-12">{`(${item.discountPercent})`}</span>
                </TableCell>
                <TableCell className="text-right py-2 bg-white text-[#211f26]">
                  {item.itemTotal}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="flex justify-between">
        <div className="flex flex-col gap-6">
          <div>
            <HeadingSm className="mb-1 text-[#211f26]">
              Amount in Words
            </HeadingSm>
            <BodySm className="text-[#65636d]">
              Five Hundered and Seventy Rupees Only.
            </BodySm>
          </div>
          <div>
            <HeadingSm className="mb-1 text-[#211f26]">
              Terms &amp; Conditions
            </HeadingSm>
            <BodySm className="text-[#65636d]">
              Thank you for doing business with us.
            </BodySm>
          </div>
          <div>
            <HeadingSm className="mb-1 text-[#211f26]">Bank Details</HeadingSm>
            <div className="flex flex-col gap-1">
              <div className="flex">
                <BodySm className="w-[130px] text-[#65636d]">Bank Name:</BodySm>
                <BodySm className="text-[#211f26] font-medium">Nic Asia</BodySm>
              </div>
              <div className="flex">
                <BodySm className="w-[130px] text-[#65636d]">
                  Account Name:
                </BodySm>
                <BodySm className="text-[#211f26] font-medium">
                  Ram Karki
                </BodySm>
              </div>
              <div className="flex">
                <BodySm className="w-[130px] text-[#65636d]">
                  Account Number:
                </BodySm>
                <BodySm className="text-[#211f26] font-medium">
                  423242342342343
                </BodySm>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex">
            <BodySm className="w-[150px] text-[#65636d]">Sub Total</BodySm>
            <BodySm className="text-[#211f26] font-medium">Rs. 570</BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[#65636d]">Discount(10%)</BodySm>
            <BodySm className="text-[#211f26] font-medium">Rs. 57</BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[#65636d]">Total Amount</BodySm>
            <BodySm className="text-[#211f26] font-medium">Rs. 513</BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[#65636d]">
              Received Amount
            </BodySm>
            <BodySm className="text-[#211f26] font-medium">Rs. 100</BodySm>
          </div>
          <div className="flex border-y border-[#C3C3C3] border-dotted py-1">
            <HeadingMd className="w-[150px] text-[#211f26]">
              Amount Due
            </HeadingMd>
            <HeadingMd className="text-[#211f26]">Rs. 413</HeadingMd>
          </div>
        </div>
      </div>
    </div>
  );
};

const InvoiceStyleCompact = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <figure className="relative w-[50px] h-[50px]">
            <Image fill src="/img/hamro-pasal.png" alt="Hamro Pasal" />
          </figure>
          <div className="flex flex-col gap-[2px]">
            <HeadingSm className="text-[#211f26]">Hamro Pasal</HeadingSm>
            <div className="flex flex-wrap items-center gap-2">
              <BodyXs className="text-[#65636d]">+977 9812345678</BodyXs>
              <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
              <BodyXs className="text-[#65636d]">hamropasal@gmail.com</BodyXs>
              <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
              <BodyXs className="text-[#65636d]">Kathmandu, Nepal</BodyXs>
            </div>
            <BodyXs className="text-[#65636d]">Reg No. 12342343</BodyXs>
          </div>
        </div>
        <figure className="relative w-[100px] aspect-[141/44]">
          <Image
            fill
            className="object-contain"
            src="/region/nepal/karobar-light.png"
            alt="logo of Karobar"
          />
        </figure>
      </div>
      <HeadingMd className="text-center text-[#211f26]">
        SALES INVOICE
      </HeadingMd>
      <div className="flex justify-between flex-wrap">
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D] mb-2">Invoice No.</BodySm>
          <BodySm className="font-medium mb-2 text-[#211F26]">#INV0001</BodySm>
        </div>
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D] mb-2">Invoice Date</BodySm>
          <BodySm className="font-medium mb-2 text-[#211F26]">
            Sep 24, 2023
          </BodySm>
        </div>
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D] mb-2">Due Date</BodySm>
          <BodySm className="font-medium mb-2 text-[#211F26]">
            Sep 30, 2023
          </BodySm>
        </div>
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D] mb-2">Party:</BodySm>
          <BodySm className="font-medium mb-2 text-[#211F26]">Ram Karki</BodySm>
        </div>
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D]  mb-2">Address:</BodySm>
          <BodySm className="font-medium mb-2 text-[#211F26]">
            9812345678
          </BodySm>
        </div>
        <div className="flex w-[33%] gap-2">
          <BodySm className="text-[#65636D">Phone No.</BodySm>
          <BodySm className="font-medium text-[#211F26]">
            Kathmandu, Nepal
          </BodySm>
        </div>
      </div>
      <Table containerClassName="rounded-none border-[#1C0037] border-opacity-10">
        <TableHeader className="bg-[#faf9fb]">
          <TableRow className="border-[#1C0037] border-opacity-10 pointer-events-none">
            <TableHead className="border-r text-[#211f26] text-center py-[6px] h-10 text-[13px] border-[#1C0037] border-opacity-10">
              S.N
            </TableHead>
            <TableHead className="border-r text-[#211f26] py-[6px] h-10 text-[13px] border-[#1C0037] border-opacity-10">
              Name
            </TableHead>
            <TableHead className="border-r text-[#211f26] text-center py-[6px] h-10 text-[13px] border-[#1C0037] border-opacity-10">
              Quantity
            </TableHead>
            <TableHead className="border-r text-[#211f26] text-right py-[6px] h-10 text-[13px] border-[#1C0037] border-opacity-10">
              Rate
            </TableHead>
            <TableHead className="border-r text-[#211f26] text-center py-[6px] h-10 text-[13px] border-[#1C0037] border-opacity-10">
              Discount
            </TableHead>
            <TableHead className="py-[6px] text-[#211f26] text-right text-[13px] h-10">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sampleInvoiceData.map((item, index) => {
            return (
              <TableRow
                key={index}
                className="border-[#1C0037] border-opacity-10"
              >
                <TableCell className="border-r text-center py-[6px] border-[#1C0037] border-opacity-10 text-[13px] bg-white text-[#211f26]">
                  {index + 1}
                </TableCell>
                <TableCell className="border-r py-[6px] border-[#1C0037] border-opacity-10 text-[13px] bg-white text-[#211f26]">
                  {item.itemName}
                </TableCell>
                <TableCell className="border-r text-center py-[6px] border-[#1C0037] border-opacity-10 text-[13px] bg-white text-[#211f26]">
                  {item?.quantity}
                </TableCell>
                <TableCell className="border-r text-right py-[6px] border-[#1C0037] border-opacity-10 text-[13px] bg-white text-[#211f26]">
                  {item.rate}
                </TableCell>
                <TableCell className="border-r text-center py-[6px] border-[#1C0037] border-opacity-10 text-[13px] bg-white text-[#211f26]">
                  {item.discountAmount} {"  "}
                  <span className="text-[#65636d] text-12">{`(${item.discountPercent})`}</span>
                </TableCell>
                <TableCell className="text-right py-[6px] text-[13px] bg-white text-[#211f26]">
                  {item.itemTotal}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="flex justify-between">
        <div className="flex flex-col gap-6">
          <div>
            <BodySm className="mb-1 font-medium text-[#211f26]">
              Amount in Words
            </BodySm>
            <BodySm className="text-[13px] text-[#65636d]">
              Five Hundered and Seventy Rupees Only.
            </BodySm>
          </div>
          <div>
            <BodySm className="mb-1 font-medium text-[#211f26]">
              Terms &amp; Conditions
            </BodySm>
            <BodySm className="text-[13px] text-[#65636d]">
              Thank you for doing business with us.
            </BodySm>
          </div>
          <div>
            <BodySm className="mb-1 font-medium text-[#211f26]">
              Bank Details
            </BodySm>
            <div className="flex flex-col gap-1">
              <div className="flex">
                <BodySm className="w-[130px] text-[13px] text-[#65636d]">
                  Bank Name:
                </BodySm>
                <BodySm className="text-[#211f26] font-medium text-[13px]">
                  Nic Asia
                </BodySm>
              </div>
              <div className="flex">
                <BodySm className="w-[130px] text-[13px] text-[#65636d]">
                  Account Name:
                </BodySm>
                <BodySm className="text-[#211f26] font-medium text-[13px]">
                  Ram Karki
                </BodySm>
              </div>
              <div className="flex">
                <BodySm className="w-[130px] text-[13px] text-[#65636d]">
                  Account Number:
                </BodySm>
                <BodySm className="text-[#211f26] font-medium text-[13px]">
                  423242342342343
                </BodySm>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex">
            <BodySm className="w-[150px] text-[13px] text-[#65636d]">
              Sub Total
            </BodySm>
            <BodySm className="text-[#211f26] font-medium text-[13px]">
              Rs. 570
            </BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[13px] text-[#65636d]">
              Discount(10%)
            </BodySm>
            <BodySm className="text-[#211f26] font-medium text-[13px]">
              Rs. 57
            </BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[13px] text-[#65636d]">
              Total Amount
            </BodySm>
            <BodySm className="text-[#211f26] font-medium text-[13px]">
              Rs. 513
            </BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[13px] text-[#65636d]">
              Received Amount
            </BodySm>
            <BodySm className="text-[#211f26] font-medium text-[13px]">
              Rs. 100
            </BodySm>
          </div>
          <div className="flex">
            <BodySm className="w-[150px] text-[#211f26] font-medium text-[13px]">
              Amount Due
            </BodySm>
            <BodySm className="text-[#211f26] font-medium text-[13px]">
              Rs. 413
            </BodySm>
          </div>
        </div>
      </div>
    </div>
  );
};

const sampleInvoiceData = [
  {
    itemName: "Gaming Chair",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
  {
    itemName: "Gaming Table",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
  {
    itemName: "Mouse",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
  {
    itemName: "Monitor",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
  {
    itemName: "Keyboard",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
  {
    itemName: "Speaker",
    quantity: "1 pcs",
    rate: "Rs. 100",
    discountAmount: "Rs. 5",
    discountPercent: "5%",
    itemTotal: "Rs. 95",
  },
];

export { InvoiceStyleStandard, InvoiceStyleCompact };
