import { Skeleton } from "@/components/arc/skeleton/skeleton";

export default function Loading() {
  return (
    <main id="main" className="page route-loading">
      <Skeleton label="Loading page" lines={3} />
    </main>
  );
}
