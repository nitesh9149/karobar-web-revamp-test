import { Page } from "@/components/ui/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { businessTypes } from "@/data/business";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";

async function fetchServerPage(limit, offset = 0) {
  console.log({ limit, offset });
  const response = await axios.get("http://localhost:3000/api/demo-api", {
    params: {
      limit,
      offset,
    },
  });
  return response.data;
}

// export default function Demo() {
//   const { isLoading, data, fetchNextPage, isFetching, isFetchingNextPage } =
//     useInfiniteQuery({
//       queryKey: ["projects"],
//       queryFn: (ctx) => fetchServerPage(10, ctx.pageParam),
//       getNextPageParam: (_lastGroup, groups) => groups.length,
//     });

//   const allRows = data ? data.pages.flatMap((d) => d.rows) : [];

//   // I am assuming there are 1 lakh rows in db
//   const totalRowsInDbCount = 100000;
//   // use these in your cases
//   // const totalRowsInDbCount = data.pages?.[0]?.count ?? 0;

//   const [tableContainerRef, fetchMoreOnBottomReached] =
//     useFetchNextDataOnBottomReached({
//       fetchNextPage,
//       isFetching,
//       totalFetchedCount: allRows.length,
//       totalDbRowCount: totalRowsInDbCount,
//     });

//   return (
//     <Page className="space-y-6">
//       <h2>All Rows ({allRows.length})</h2>
//       <Table
//         ref={tableContainerRef}
//         containerClassName="h-[400px] overflow-y-auto"
//         onTableContainerScroll={fetchMoreOnBottomReached}
//       >
//         <TableHeader className="sticky top-0 z-[1]">
//           <TableRow>
//             <TableHead>Col 1</TableHead>
//             <TableHead>Col 1</TableHead>
//             <TableHead>Col 1</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {isLoading ? (
//             <TableSkeleton row={5} col={3} />
//           ) : (
//             allRows.map((row) => (
//               <TableRow key={row}>
//                 {[...Array(3).keys()].map((id) => (
//                   <TableCell key={id}>Cell - {row} </TableCell>
//                 ))}
//               </TableRow>
//             ))
//           )}

//           {isFetchingNextPage && <TableSkeleton row={5} col={3} />}
//         </TableBody>
//       </Table>
//     </Page>
//   );
// }

export default function Demo() {
  const [selectedBusinessType, setSelectedBusinessType] = useState("");

  return (
    <div>
      <select
        value={selectedBusinessType}
        onChange={(e) => setSelectedBusinessType(e.target.value)}
      >
        <option value="">Business Type</option>
        {businessTypes.map((businessType) => (
          <option value={businessType.value} key={businessType.value}>
            {businessType.label}
          </option>
        ))}
      </select>
    </div>
  );
}

DashboardLayoutWrapper(Demo);
