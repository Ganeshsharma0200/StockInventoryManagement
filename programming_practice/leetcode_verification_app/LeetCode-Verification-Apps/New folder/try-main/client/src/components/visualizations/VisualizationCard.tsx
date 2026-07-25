import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Visualization } from "@shared/schema";
import {
  BarChart2,
  LineChart,
  PieChart,
  Trash2,
  ExternalLink,
  MoreHorizontal,
  Download,
  Edit,
} from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRef, useEffect } from "react";
import Chart from "chart.js/auto";
import { useToast } from "@/hooks/use-toast";

interface VisualizationCardProps {
  visualization: Visualization;
  datasetName: string;
  onDelete: () => void;
}

export default function VisualizationCard({
  visualization,
  datasetName,
  onDelete,
}: VisualizationCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const { toast } = useToast();

  // Format the date properly
  const formatDate = (dateString: Date) => {
    const date = new Date(dateString);
    return format(date, "MMM d, yyyy");
  };

  // Get the appropriate icon based on chart type
  const getChartIcon = () => {
    const type = visualization.type.toLowerCase();
    if (type.includes("bar")) return <BarChart2 size={20} />;
    if (type.includes("line")) return <LineChart size={20} />;
    if (type.includes("pie") || type.includes("doughnut")) return <PieChart size={20} />;
    return <BarChart2 size={20} />;
  };

  // Initialize the chart based on the visualization config
  useEffect(() => {
    if (chartRef.current) {
      // Destroy existing chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext("2d");
      if (ctx) {
        try {
          const config = visualization.config;
          chartInstance.current = new Chart(ctx, {
            type: visualization.type as any,
            data: config.data,
            options: {
              ...config.options,
              responsive: true,
              maintainAspectRatio: true,
              plugins: {
                ...(config.options?.plugins || {}),
                legend: {
                  display: false,
                },
              },
            },
          });
        } catch (error) {
          console.error("Error creating chart:", error);
        }
      }
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [visualization]);

  const handleExport = () => {
    // Export chart as image
    if (chartRef.current) {
      const url = chartRef.current.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${visualization.name.replace(/\s+/g, "_")}.png`;
      link.href = url;
      link.click();
    }
  };

  const handleEdit = () => {
    toast({
      title: "Edit Visualization",
      description: "This feature is coming soon!",
    });
  };

  return (
    <>
      <Card className="rounded-xl shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="relative aspect-video mb-3 bg-neutral-50 rounded-md overflow-hidden">
            <canvas ref={chartRef} />
          </div>

          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-neutral-800 mb-1 truncate" title={visualization.name}>
                {visualization.name}
              </h3>
              <div className="flex flex-col text-xs text-neutral-500">
                <span className="flex items-center gap-1">{getChartIcon()} {visualization.type}</span>
                <span className="text-neutral-400">From {datasetName}</span>
                <span>{formatDate(visualization.created)}</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExport}>
                  <Download className="mr-2" size={16} /> Export as Image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit className="mr-2" size={16} /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-500 focus:text-red-500"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="mr-2" size={16} /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the visualization "{visualization.name}". This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="bg-red-500 hover:bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
