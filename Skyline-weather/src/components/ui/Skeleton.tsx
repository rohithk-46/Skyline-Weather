interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`glass-skeleton rounded-2xl ${className}`}
      aria-hidden="true"
    />
  )
}

export function WeatherDashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading weather data">
      <div className="space-y-3 px-1 pt-2">
        <Skeleton className="h-4 w-48" />
        <div className="flex items-end gap-5">
          <Skeleton className="h-24 w-40 rounded-3xl" />
          <div className="space-y-2 pb-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>

      <Skeleton className="h-32 w-full rounded-[26px]" />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Skeleton className="h-80 w-full rounded-[26px] xl:col-span-5" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:col-span-7">
          <Skeleton className="h-44 rounded-[26px]" />
          <Skeleton className="h-44 rounded-[26px]" />
          <Skeleton className="h-32 rounded-[26px]" />
          <Skeleton className="h-32 rounded-[26px]" />
        </div>
      </div>
    </div>
  )
}
