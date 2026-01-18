"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Grid3x3,
  RotateCw,
  DollarSign,
  TrendingUp,
  Calendar,
  PieChart,
  Settings,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function ModernDashboard() {
  const [activeSection, setActiveSection] = useState("Desktop");
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  const sidebarCategories = [
    { icon: DollarSign, label: "Income Tracking", href: "#" },
    { icon: TrendingUp, label: "Expenses", href: "#" },
    { icon: Calendar, label: "Records", href: "#" },
    { icon: PieChart, label: "Budget Planning", href: "#" },
    { icon: FileText, label: "Reports", href: "#" },
    { icon: Settings, label: "Settings", href: "#" },
  ];

  const installedFeatures = [
    {
      name: "Pay Records",
      status: "Active",
      statusColor: "green",
      icon: Calendar,
      borderColor: "border-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      name: "Budget Manager",
      status: "Active",
      statusColor: "green",
      icon: PieChart,
      borderColor: "border-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      name: "Category Tracker",
      status: "Active",
      statusColor: "green",
      icon: Grid3x3,
      borderColor: "border-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ];

  const availableFeatures = [
    {
      name: "Advanced Reports",
      description: "Generate detailed financial reports with charts and insights",
      icon: FileText,
      borderColor: "border-navy-light",
    },
    {
      name: "Export Tools",
      description: "Export your data to various formats including PDF and Excel",
      icon: FileText,
      borderColor: "border-emerald",
    },
    {
      name: "Tax Calculator",
      description: "Calculate your tax obligations based on Philippine tax laws",
      icon: DollarSign,
      borderColor: "border-blue-500",
    },
  ];

  return (
    <div className="h-full w-full flex bg-gradient-to-br from-emerald-light via-background to-navy-light">
      {/* Sidebar */}
      <aside className="w-60 border-r border-border bg-card/50 backdrop-blur-sm p-6 overflow-y-auto shrink-0 hidden lg:flex flex-col">
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-3 uppercase">Features</h3>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm">
                <Grid3x3 className="w-4 h-4" />
                All Features
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm">
                <RotateCw className="w-4 h-4" />
                Updates
                <Badge variant="secondary" className="ml-auto">3</Badge>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-3 uppercase">Categories</h3>
            <div className="space-y-1">
              {sidebarCategories.map((category) => (
                <a
                  key={category.label}
                  href={category.href}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
                >
                  <category.icon className="w-4 h-4" />
                  {category.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto backdrop-blur-xl bg-background/40">
            <div className="p-6 lg:p-10 space-y-6">
              {/* Hero Card */}
              <Card className="bg-gradient-to-br from-emerald via-emerald-light to-emerald-light border-none overflow-hidden">
                <CardContent className="p-8 lg:p-10 flex items-center justify-between">
                  <div className="max-w-md">
                    <h2 className="text-2xl font-bold text-navy mb-2 flex items-center gap-2">
                      <DollarSign className="w-7 h-7" />
                      Sahod.io Premium
                    </h2>
                    <p className="text-navy/80 text-sm leading-relaxed mb-4">
                      Unlock advanced financial tracking features with our premium plan. Get detailed
                      analytics, custom reports, and priority support.
                    </p>
                    <Button className="bg-navy hover:bg-navy-light text-white">
                      Start Free Trial
                    </Button>
                  </div>
                  <Image
                    src="https://assets.codepen.io/3364143/glass.png"
                    alt="Premium"
                    width={176}
                    height={176}
                    className="w-44 object-contain -mt-6 hidden lg:block"
                    unoptimized
                  />
                </CardContent>
              </Card>

              {/* Section Tabs */}
              <div className="flex items-center gap-6 border-b border-border">
                <span className="text-sm font-medium py-3">All</span>
                {["Desktop", "Mobile", "Web"].map((section) => (
                  <button
                    key={section}
                    onClick={() => setActiveSection(section)}
                    className={cn(
                      "text-sm font-medium py-3 border-b-2 transition-colors",
                      activeSection === section
                        ? "text-foreground border-foreground"
                        : "text-muted-foreground border-transparent hover:text-foreground"
                    )}
                  >
                    {section}
                  </button>
                ))}
              </div>

              {/* Installed Features */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase">Active Features</h3>
                <Card>
                  <CardContent className="p-0 divide-y divide-border">
                    {installedFeatures.map((feature) => (
                      <div key={feature.name} className="p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors">
                        <div className={cn("p-3 rounded-lg", feature.bgColor, feature.borderColor, "border")}>
                          <feature.icon className="w-6 h-6" />
                        </div>
                        <span className="font-medium flex-1">{feature.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={cn("w-2 h-2 rounded-full", feature.statusColor === "green" && "bg-green-500")} />
                          <span className="text-sm text-muted-foreground w-20">{feature.status}</span>
                        </div>
                        <Button variant="outline" size="sm">Open</Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Configure</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">Disable</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Available Features */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase">Available Features</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {availableFeatures.map((feature) => (
                    <Card key={feature.name} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                          <div className={cn("p-2 rounded-lg bg-muted border", feature.borderColor)}>
                            <feature.icon className="w-5 h-5" />
                          </div>
                          {feature.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CardDescription className="line-clamp-2">{feature.description}</CardDescription>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedFeature(feature.name);
                              setShowUpdateDialog(true);
                            }}
                          >
                            Enable
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Learn More</DropdownMenuItem>
                              <DropdownMenuItem>View Documentation</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
      </main>

      {/* Update Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enable {selectedFeature}</DialogTitle>
            <DialogDescription>
              Configure your preferences before enabling this feature.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="import-settings"
                className="mt-1 w-4 h-4 rounded border-border"
                defaultChecked
              />
              <label htmlFor="import-settings" className="text-sm flex-1 cursor-pointer">
                Import previous settings and preferences
              </label>
            </div>
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="auto-sync"
                className="mt-1 w-4 h-4 rounded border-border"
              />
              <label htmlFor="auto-sync" className="text-sm flex-1 cursor-pointer">
                Enable automatic synchronization
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpdateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowUpdateDialog(false)}>
              Enable Feature
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
