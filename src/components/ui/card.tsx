import * as React from "react"

import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col rounded-md border border-border",
        "shadow-card transition-shadow duration-200",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "flex items-center justify-between p-4 pb-2",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-xs font-medium uppercase tracking-wide text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm mt-1", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "flex items-center gap-1",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("p-4 pt-2", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center p-4 pt-0 border-t border-border mt-auto", className)}
      {...props}
    />
  )
}

// NobleUI-style stat card for dashboard KPIs
function StatCard({
  className,
  title,
  value,
  trend,
  trendDirection,
  icon: Icon,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  title: string
  value: string | number
  trend?: string
  trendDirection?: "up" | "down" | "neutral"
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <Card className={cn("overflow-hidden", className)} {...props}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {Icon && (
          <CardAction>
            <Icon className="h-5 w-5 text-muted-foreground" />
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="pb-4">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-2xl font-semibold text-foreground">
              {value}
            </div>
            {trend && (
              <div className={cn(
                "flex items-center gap-1 text-sm mt-1",
                trendDirection === "up" && "text-success",
                trendDirection === "down" && "text-danger",
                trendDirection === "neutral" && "text-muted-foreground"
              )}>
                <span>{trend}</span>
              </div>
            )}
          </div>
          {children && (
            <div className="flex-shrink-0">
              {children}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  StatCard,
}
