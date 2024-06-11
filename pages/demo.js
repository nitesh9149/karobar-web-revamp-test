// import * as React from "react";
// import { useInfiniteQuery } from "@tanstack/react-query";
// import { useVirtualizer } from "@tanstack/react-virtual";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";

import { cn } from "@/utils";

// async function fetchServerPage(limit, offset) {
//   console.log("fetching Next");
//   const rows = new Array(limit)
//     .fill(0)
//     .map((e, i) => `Async loaded row #${i + offset * limit}`);
//   await new Promise((r) => setTimeout(r, 500));
//   return { rows, nextOffset: offset + 1 };
// }

// function VirtualizedTable() {
//   const { data, isFetchingNextPage, fetchNextPage, hasNextPage } =
//     useInfiniteQuery({
//       queryKey: ["projects"],
//       initialPageParam: 0,
//       queryFn: (ctx) => fetchServerPage(100, ctx.pageParam),
//       getNextPageParam: (_lastGroup, groups) => groups.length,
//     });

//   const allRows = data ? data.pages.flatMap((d) => d.rows) : [];

//   const tableContainerRef = React.useRef();

//   const rowVirtualizer = useVirtualizer({
//     count: allRows.length,
//     getScrollElement: () => tableContainerRef.current,
//     estimateSize: () => 200,
//     overscan: 5,
//     measureElement:
//       typeof window !== "undefined" &&
//       navigator.userAgent.indexOf("Firefox") === -1
//         ? (element) => element?.getBoundingClientRect().height
//         : undefined,
//   });

//   const items = rowVirtualizer.getVirtualItems();

//   React.useEffect(() => {
//     const [lastItem] = [...items].reverse();

//     if (!lastItem) {
//       return;
//     }

//     if (
//       lastItem.index >= allRows.length - 1 &&
//       hasNextPage &&
//       !isFetchingNextPage
//     ) {
//       fetchNextPage();
//     }
//   }, [hasNextPage, fetchNextPage, allRows.length, isFetchingNextPage, items]);

//   return (
//     <div>
//       <h2>All Rows ({allRows.length})</h2>
//       <Table
//         ref={tableContainerRef}
//         className="grid"
//         containerClassName="relative h-[400px] overflow-y-auto"
//       >
//         <TableHeader>
//           <TableRow>
//             <TableHead>Type</TableHead>
//             <TableHead>Date</TableHead>
//             <TableHead>Total</TableHead>
//             <TableHead>Balance</TableHead>
//             <TableHead>Remarks</TableHead>
//           </TableRow>
//         </TableHeader>

//         <TableBody
//           className="contents relative"
//           style={{
//             height: `${rowVirtualizer.getTotalSize()}px`,
//           }}
//         >
//           {rowVirtualizer.getVirtualItems().map((virtualRow) => {
//             const row = allRows[virtualRow.index];
//             return (
//               <TableRow
//                 key={virtualRow.index}
//                 data-index={virtualRow.index}
//                 ref={(node) => rowVirtualizer.measureElement(node)}
//                 className="absolute contents"
//                 style={{
//                   transform: `translateY(${virtualRow.start}px)`,
//                 }}
//               >
//                 {[...Array(5).keys()].map((id) => (
//                   <TableCell
//                     className={id % 2 === 0 ? "w-[400px]" : "w-[150px]"}
//                     key={id}
//                   >
//                     {row}
//                     <br />
//                     Lorem ipsum, dolor sit amet consectetur adipisicing elit.
//                     Maiores iste, consequuntur facere voluptatibus, dolorem esse
//                     ab vel minima quaerat architecto, impedit dolore similique!
//                     Dolores quasi quas delectus optio, sit laudantium?
//                   </TableCell>
//                 ))}
//               </TableRow>
//             );
//           })}
//         </TableBody>
//       </Table>

//       {/* <Table containerClassName="h-[400px] overflow-y-auto">
//         <TableHeader>
//           <TableRow>
//             <TableHead>Type</TableHead>
//             <TableHead>Date</TableHead>
//             <TableHead>Total</TableHead>
//             <TableHead>Balance</TableHead>
//             <TableHead>Remarks</TableHead>
//           </TableRow>
//         </TableHeader>

//         <TableBody>
//           {allRows.map((row, index) => {
//             return (
//               <TableRow key={index}>
//                 {[...Array(5).keys()].map((id) => (
//                   <TableCell key={id}>
//                     {row}
//                     <br />
//                     Lorem ipsum, dolor sit amet consectetur adipisicing elit.
//                     Maiores iste, consequuntur facere voluptatibus, dolorem esse
//                     ab vel minima quaerat architecto, impedit dolore similique!
//                     Dolores quasi quas delectus optio, sit laudantium?
//                   </TableCell>
//                 ))}
//               </TableRow>
//             );
//           })}
//         </TableBody>
//       </Table> */}
//     </div>
//   );
// }

// export default function DemoPage() {
//   const [search, setSearch] = React.useState("");
//   return (
//     <div className="space-y-4">
//       <input
//         type="text"
//         placeholder="Enter a Search"
//         value={search}
//         onChange={(e) => setSearch(e.target.value)}
//       />
//       <VirtualizedTable />
//     </div>
//   );
// }

export default function Demo() {
  return (
    <div className="h-[400px] overflow-y-auto border border-primary">
      <table className="w-full border border-orange">
        <thead>
          <tr className="[&>*]:border [&>*]:border-blue ">
            <th>First Name</th>
            <th>Last Name</th>
            <th>Age</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(100).keys()].map((id) => (
            <tr key={id}>
              {[...Array(4).keys()].map((id) => (
                <td
                  className={cn(
                    "border  border-error",
                    id === 2 && "bg-fill-cyan w-[300px]"
                  )}
                  key={id}
                >
                  Cell -{id}{" "}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
