// Khung tải của khối, không thêm primitive ngoài scope NV-11.
export function Skeleton({ ten }: { ten: string }) {
  return <div role="status" className="space-y-2"><p>{ten}</p>
    <div aria-hidden="true" className="h-12 animate-pulse rounded-md bg-muted" />
  </div>;
}
