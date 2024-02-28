import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UnitActions } from "./units-actions";
const data = [
  {
    unitName: "Pound",
    shortName: "lb",
  },
  {
    unitName: "Kilogram",
    shortName: "kg",
  },
  {
    unitName: "Miligram",
    shortName: "mg",
  },
  {
    unitName: "Millimetre",
    shortName: "mm",
  },
  {
    unitName: "Kilometer",
    shortName: "km",
  },
  {
    unitName: "Centimeter",
    shortName: "cm",
  },
  {
    unitName: "Boxes",
    shortName: "box",
  },
  {
    unitName: "Pieces",
    shortName: "Pcs",
  },
  {
    unitName: "Packet",
    shortName: "Pac",
  },
  {
    unitName: "Liter",
    shortName: "Ltr",
  },
];
export function UnitsTable() {
  return (
    <Table className="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[16rem]">Unit Name</TableHead>
          <TableHead>Short Unit Name</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(({ unitName, shortName }) => {
          return (
            <TableRow key={shortName}>
              <TableCell>{unitName}</TableCell>
              <TableCell>{shortName}</TableCell>
              <TableCell>
                <UnitActions />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
