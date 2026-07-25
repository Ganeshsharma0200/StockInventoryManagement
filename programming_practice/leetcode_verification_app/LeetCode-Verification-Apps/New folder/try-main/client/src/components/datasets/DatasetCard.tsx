import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dataset } from "@shared/schema";
import { Eye, Trash2, MoreHorizontal, BarChart2, Zap } from "lucide-react";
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
import { useLocation } from "wouter";

interface DatasetCardProps {
  dataset: Dataset;
  onClick: () => void;
  onDelete: () => void;
}

export default function DatasetCard({ dataset, onClick, onDelete }: DatasetCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [, navigate] = useLocation();

  // Format the date properly
  const formatDate = (dateString: Date) => {
    const date = new Date(dateString);
    return format(date, "MMM d, yyyy");
  };

  // Get data quality score if available
  const getDataQualityScore = () => {
    if (dataset.dataQuality) {
      const quality = dataset.dataQuality as any;
      return quality.overallScore || quality.score || null;
    }
    return null;
  };

  const qualityScore = getDataQualityScore();

  // Count the number of data points
  const getDataPointCount = () => {
    if (dataset.data) {
      const data = dataset.data as any;
      if (Array.isArray(data)) {
        return data.length;
      } else if (typeof data === "object") {
        return Object.keys(data).length;
      }
    }
    return 0;
  };

  const dataPointCount = getDataPointCount();

  // Navigate to different sections with this dataset pre-selected
  const navigateToSection = (section: string) => {
    navigate(`/${section}?dataset=${dataset.id}`);
  };

  return (
    <>
      <Card className="rounded-xl shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-primary flex-shrink-0 mr-3">
              <BarChart2 size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-neutral-800 mb-1 truncate" title={dataset.name}>
                {dataset.name}
              </h3>
              {dataset.description && (
                <p className="text-neutral-500 text-sm mb-3 line-clamp-2">{dataset.description}</p>
              )}
              <div className="flex items-center text-xs text-neutral-500 space-x-4">
                <span>{formatDate(dataset.lastModified)}</span>
                <span>{dataPointCount.toLocaleString()} data points</span>
                {qualityScore !== null && (
                  <span className="flex items-center">
                    <span
                      className={`inline-block w-2 h-2 rounded-full mr-1 ${
                        qualityScore >= 80
                          ? "bg-success"
                          : qualityScore >= 60
                          ? "bg-warning"
                          : "bg-danger"
                      }`}
                    ></span>
                    {qualityScore}% quality
                  </span>
                )}
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onClick}>
                  <Eye className="mr-2" size={16} /> View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigateToSection("visualizations")}>
                  <BarChart2 className="mr-2" size={16} /> Create Visualization
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigateToSection("insights")}>
                  <Zap className="mr-2" size={16} /> Generate Insights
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
              This will permanently delete the dataset "{dataset.name}" and all associated insights and
              visualizations. This action cannot be undone.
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
