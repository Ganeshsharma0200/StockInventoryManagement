import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";

interface DataQualityMetric {
  name: string;
  value: number;
}

interface DataMetricsProps {
  overallScore?: number;
  metrics?: DataQualityMetric[];
  onImprove?: () => void;
  isLoading?: boolean;
}

export default function DataMetrics({ 
  overallScore = 85, 
  metrics,
  onImprove,
  isLoading = false 
}: DataMetricsProps) {
  // Default metrics if none provided
  const defaultMetrics: DataQualityMetric[] = [
    { name: "Completeness", value: 94 },
    { name: "Consistency", value: 88 },
    { name: "Relevance", value: 76 },
    { name: "Accuracy", value: 82 }
  ];

  // Use provided metrics or default
  const displayMetrics = metrics && metrics.length > 0 ? metrics : defaultMetrics;

  // Determine color based on score
  const getMetricColor = (value: number) => {
    if (value >= 80) return "bg-success";
    if (value >= 60) return "bg-warning";
    return "bg-danger";
  };

  // Determine text color based on score
  const getMetricTextColor = (value: number) => {
    if (value >= 80) return "text-success";
    if (value >= 60) return "text-warning";
    return "text-danger";
  };

  // Calculate the circumference and stroke-dasharray for the SVG circle
  const radius = 15.9155;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(overallScore / 100) * circumference}, ${circumference}`;

  return (
    <Card className="bg-white rounded-xl shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-lg font-semibold text-neutral-800">Data Quality Score</CardTitle>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          // Loading state
          <div className="space-y-6">
            <div className="flex items-center justify-center mb-6">
              <div className="w-32 h-32 rounded-full bg-neutral-100 animate-pulse"></div>
            </div>
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 bg-neutral-100 animate-pulse rounded w-20"></div>
                  <div className="h-4 bg-neutral-100 animate-pulse rounded w-10"></div>
                </div>
                <div className="w-full h-2 bg-neutral-100 animate-pulse rounded-full"></div>
              </div>
            ))}
            <div className="h-10 bg-neutral-100 animate-pulse rounded w-full mt-4"></div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <svg className="w-32 h-32" viewBox="0 0 36 36">
                  <path 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                    fill="none" 
                    stroke="#E5E7EB" 
                    strokeWidth="3" 
                  />
                  <path 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                    fill="none" 
                    stroke={overallScore >= 80 ? "#10B981" : overallScore >= 60 ? "#F59E0B" : "#EF4444"} 
                    strokeWidth="3" 
                    strokeDasharray={strokeDasharray} 
                  />
                </svg>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                  <span className="text-2xl font-bold text-neutral-800">{overallScore}%</span>
                  <span className="block text-sm text-neutral-500">
                    {overallScore >= 80 ? "Good" : overallScore >= 60 ? "Fair" : "Poor"}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              {displayMetrics.map((metric, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-neutral-700">{metric.name}</span>
                    <span className={`text-sm font-medium ${getMetricTextColor(metric.value)}`}>
                      {metric.value}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-200">
                    <div 
                      className={`h-2 rounded-full ${getMetricColor(metric.value)}`} 
                      style={{ width: `${metric.value}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-6 px-4 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-blue-50"
              onClick={onImprove}
            >
              Improve Data Quality
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
