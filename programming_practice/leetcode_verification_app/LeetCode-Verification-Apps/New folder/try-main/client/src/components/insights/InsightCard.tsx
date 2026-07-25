import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Insight } from "@shared/schema";
import { ChartLine, Lightbulb, AlertTriangle, Eye, Star, Trash2, Share2, BarChart2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface InsightCardProps {
  insight: Insight;
  datasetName: string;
  onStar: () => void;
  onDelete: () => void;
}

export default function InsightCard({
  insight,
  datasetName,
  onStar,
  onDelete,
}: InsightCardProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  const { toast } = useToast();

  // Get icon for insight type
  const getInsightIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "trend":
        return <ChartLine />;
      case "correlation":
        return <Lightbulb />;
      case "anomaly":
        return <AlertTriangle />;
      default:
        return <ChartLine />;
    }
  };

  // Get background color for insight type
  const getInsightIconBg = (type: string) => {
    switch (type.toLowerCase()) {
      case "trend":
        return "bg-blue-100 text-primary";
      case "correlation":
        return "bg-purple-100 text-accent";
      case "anomaly":
        return "bg-yellow-100 text-yellow-500";
      default:
        return "bg-blue-100 text-primary";
    }
  };

  // Format date for display
  const formatDate = (date: Date) => {
    return format(new Date(date), "MMM d, yyyy");
  };

  // Get confidence level text
  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 80) return "High";
    if (confidence >= 60) return "Medium";
    return "Low";
  };

  // Get confidence color
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-success";
    if (confidence >= 60) return "text-warning";
    return "text-danger";
  };

  const handleShare = () => {
    navigator.clipboard.writeText(insight.description);
    toast({
      title: "Copied to clipboard",
      description: "You can now paste this insight elsewhere.",
    });
  };

  return (
    <>
      <Card className="rounded-xl shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start">
            <div
              className={`w-10 h-10 rounded-lg ${getInsightIconBg(
                insight.type
              )} flex items-center justify-center mr-4 flex-shrink-0`}
            >
              {getInsightIcon(insight.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-neutral-800">{insight.type}</h3>
                <Badge
                  variant="outline"
                  className={`${getConfidenceColor(insight.confidence)} border-current`}
                >
                  {getConfidenceLevel(insight.confidence)} Confidence: {insight.confidence}%
                </Badge>
              </div>
              <p className="text-neutral-600 mb-3">{insight.description}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500">
                <span>Source: {insight.source}</span>
                <span>Dataset: {datasetName}</span>
                <span>Generated: {formatDate(insight.created)}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 ml-4">
              <Button variant="ghost" size="icon" onClick={() => setDetailOpen(true)}>
                <Eye size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={insight.starred ? "text-yellow-500" : ""}
                onClick={onStar}
              >
                <Star size={18} fill={insight.starred ? "currentColor" : "none"} />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleShare}>
                <Share2 size={18} />
              </Button>
              <Button variant="ghost" size="icon" className="text-red-500" onClick={onDelete}>
                <Trash2 size={18} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-md ${getInsightIconBg(
                  insight.type
                )} flex items-center justify-center mr-1`}
              >
                {getInsightIcon(insight.type)}
              </div>
              {insight.type} Insight
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div className="p-4 bg-neutral-50 rounded-md">
              <p className="text-neutral-800 text-lg">{insight.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-neutral-50 rounded-md">
                <h4 className="text-sm font-medium text-neutral-500 mb-1">Confidence</h4>
                <div className="flex items-center">
                  <div className="w-full h-2 rounded-full bg-neutral-200 mr-2">
                    <div
                      className={`h-2 rounded-full ${
                        insight.confidence >= 80
                          ? "bg-success"
                          : insight.confidence >= 60
                          ? "bg-warning"
                          : "bg-danger"
                      }`}
                      style={{ width: `${insight.confidence}%` }}
                    ></div>
                  </div>
                  <span className="font-semibold">{insight.confidence}%</span>
                </div>
              </div>

              <div className="p-4 bg-neutral-50 rounded-md">
                <h4 className="text-sm font-medium text-neutral-500 mb-1">Source</h4>
                <p className="font-medium">{insight.source}</p>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="mr-2" size={16} />
                Share
              </Button>
              <Button
                variant="outline"
                className={insight.starred ? "text-yellow-500 border-yellow-500" : ""}
                onClick={onStar}
              >
                <Star className="mr-2" size={16} fill={insight.starred ? "currentColor" : "none"} />
                {insight.starred ? "Starred" : "Star"}
              </Button>
              <Button>
                <BarChart2 className="mr-2" size={16} />
                Visualize
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
