import { cacheLife } from "next/cache";
import { db } from "@/server/db";

export async function getDeliveryAreas() {
  "use cache";
  cacheLife("minutes");
  return db.deliveryPinCode.findMany({
    where: { isActive: true },
    orderBy: { pinCode: "asc" },
    select: { pinCode: true, area: true, chargePaise: true },
  });
}
