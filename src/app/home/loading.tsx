import { Skeleton } from "@/components/arc/skeleton/skeleton";

export default function Loading() {
  return (
    <main id="main" className="page route-loading">
      <Skeleton label="Loading home" lines={2} />
      <Skeleton label="Loading home content" lines={4} avatar />
    </main>
  );
}
