"use client";

// Buket her seferinde rastgele olduğu için sunucuda çizilmez; sahne yalnızca tarayıcıda yüklenir.
import dynamic from "next/dynamic";

export const BouquetLoader = dynamic(() => import("./BouquetScene").then((m) => m.BouquetScene), {
  ssr: false,
  // Sahne inerken sayfa zıplamasın.
  loading: () => <div className="m-auto aspect-[710/665] w-full max-w-[34rem]" />,
});
