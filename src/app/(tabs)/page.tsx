"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const tasks = [
  {
    href: "/task-2",
    title: "Task 1: Basic CRUD",
    description:
      "Core todo management with create, read, update, and delete operations. Demonstrates REST API integration with GET, POST, PUT, and DELETE endpoints.",
    features: ["Create todos", "Toggle completion", "Delete todos", "Activity logging"],
    badge: "Foundation",
    badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  },
  {
    href: "/task-2",
    title: "Task 2: Extended Features",
    description:
      "Builds on Task 1 with pagination, filtering, sorting, and person assignment. Uses query parameters and the PATCH /todos/:id/assign endpoint.",
    features: [
      "Pagination (page + limit)",
      "Sort by field & order",
      "Filter by status & search",
      "Assign person to todo",
    ],
    badge: "Extension",
    badgeColor: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  },
];

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Project Overview</CardTitle>
          <CardDescription>
            A full-stack todo application demonstrating REST API design, frontend integration, and testing. 
            Each task builds on the previous one, adding more features and API endpoints.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {tasks.map((task) => (
            <Link key={task.title} href={task.href} className="block group">
              <div className="rounded-lg border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/30 group-hover:bg-muted/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                        {task.title}
                      </h3>
                      <Badge className={`text-[10px] px-1.5 py-0 ${task.badgeColor}`}>
                        {task.badge}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {task.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {task.features.map((f) => (
                        <Badge key={f} variant="outline" className="text-[10px] font-normal">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <span className="text-muted-foreground group-hover:text-primary transition-colors mt-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/api" className="rounded-lg border border-border p-3 text-center hover:shadow-sm hover:border-primary/30 transition-all">
              <div className="text-sm font-medium">📋 API Spec</div>
              <div className="text-xs text-muted-foreground mt-1">View endpoint docs</div>
            </Link>
            <Link href="/test" className="rounded-lg border border-border p-3 text-center hover:shadow-sm hover:border-primary/30 transition-all">
              <div className="text-sm font-medium">🧪 Test Backend</div>
              <div className="text-xs text-muted-foreground mt-1">Run automated tests</div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
