import React from "react";
import { DeletedParties } from "@/components/recycle-bin/deleted-parties";
import { DeletedSales } from "@/components/recycle-bin/deleted-sales";
import { DeletedItems } from "@/components/recycle-bin/deleted-items";
import { DeletedPurchases } from "@/components/recycle-bin/deleted-purchases";
import { DeletedPayments } from "@/components/recycle-bin/deleted-payments";
import { DeletedOthers } from "@/components/recycle-bin/deleted-others";
import { DeletedIncomeExpense } from "@/components/recycle-bin/deleted-income-expense";
import { RecycleBinLayoutWrapper } from "@/layouts/recycle-bin";
import { useRouter } from "next/router";

export default function RecycleTypePage() {
  const router = useRouter();
  const type = router.query.type;
  let Comp;
  switch (type) {
    case "parties":
      Comp = DeletedParties;
      break;
    case "items":
      Comp = DeletedItems;
      break;
    case "sales":
      Comp = DeletedSales;
      break;
    case "purchases":
      Comp = DeletedPurchases;
      break;
    case "payments":
      Comp = DeletedPayments;
      break;
    case "income-expenses":
      Comp = DeletedIncomeExpense;
      break;
    default:
      Comp = DeletedOthers;
  }
  return (
    <section className="p-6 h-full bg-background">
      <Comp />
    </section>
  );
}

RecycleBinLayoutWrapper(RecycleTypePage);
