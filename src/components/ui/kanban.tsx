"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, DollarSign, MessageSquare } from "lucide-react";

interface KanbanColumnProps {
  title: string;
  status: string;
  items: any[];
  className?: string;
  priorityColors: Record<string, string>;
  onItemClick?: (item: any) => void;
}

export function KanbanColumn({ title, status, items, className, priorityColors, onItemClick }: KanbanColumnProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-1.5">{title}</h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-bold text-foreground">{items.length}</span>
          <span className="text-xs text-muted-foreground">requests</span>
        </div>
      </div>
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[calc(100vh-300px)] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card
              className="cursor-pointer shadow-sm hover:shadow-md transition-all duration-200 border-border"
              onClick={() => onItemClick?.(item)}
            >
              <CardHeader className="pb-2.5 px-4 pt-4">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-sm leading-tight font-semibold">{item.issue}</CardTitle>
                  <Badge variant="outline" className={cn("shrink-0 text-xs", priorityColors[item.priority as keyof typeof priorityColors])}>
                    {item.priority}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {item.property} • Unit {item.unit}
                </p>
              </CardHeader>
              <CardContent className="pt-0 px-4 pb-4 space-y-2.5">
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{item.description}</p>
                
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <User className="h-3 w-3 shrink-0" />
                    <span className="truncate">{item.tenant}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span>{item.createdDate}</span>
                  </div>
                  {item.estimatedCost && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <DollarSign className="h-3 w-3 shrink-0" />
                      <span>{item.estimatedCost}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-1.5 pt-2">
                  <Button size="sm" variant="ghost" className="h-7 text-xs px-2 flex-1">
                    <MessageSquare className="h-3 w-3 mr-1" />
                    Message
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs px-2 flex-1">
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {items.length === 0 && (
          <div className="flex items-center justify-center h-24 border-2 border-dashed border-border rounded-lg mt-2">
            <p className="text-xs text-muted-foreground">No requests</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  items: any[];
  priorityColors: Record<string, string>;
  onItemClick?: (item: any) => void;
}

export function KanbanBoard({ items, priorityColors, onItemClick }: KanbanBoardProps) {
  const columns = [
    { title: "Submitted", status: "submitted", color: "border-blue-500/20 bg-blue-500/5" },
    { title: "Scheduled", status: "scheduled", color: "border-yellow-500/20 bg-yellow-500/5" },
    { title: "In Progress", status: "in-progress", color: "border-orange-500/20 bg-orange-500/5" },
    { title: "Resolved", status: "resolved", color: "border-green-500/20 bg-green-500/5" },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 pb-2">
      {columns.map((column) => {
        const columnItems = items.filter((item) => item.status === column.status);
        return (
          <div
            key={column.status}
            className={cn(
              "rounded-lg border-2 p-3 min-w-0",
              column.color
            )}
          >
            <KanbanColumn
              title={column.title}
              status={column.status}
              items={columnItems}
              priorityColors={priorityColors}
              onItemClick={onItemClick}
            />
          </div>
        );
      })}
    </div>
  );
}

