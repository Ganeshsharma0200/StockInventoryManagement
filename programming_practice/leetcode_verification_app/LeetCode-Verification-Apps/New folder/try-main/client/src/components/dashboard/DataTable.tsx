import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, ChartLine, Lightbulb, AlertTriangle, Eye, Star, MoreHorizontal, ChevronLeft, ChevronRight } from "lucide-react";

interface InsightType {
  id: number;
  type: string;
  description: string;
  confidence: number;
  source: string;
  starred?: boolean;
}

interface DataTableProps {
  insights?: InsightType[];
  title?: string;
  description?: string;
  onGenerateMore?: () => void;
  onViewInsight?: (id: number) => void;
  onStarInsight?: (id: number, starred: boolean) => void;
  onMoreOptions?: (id: number) => void;
  isLoading?: boolean;
  page?: number;
  totalPages?: number;
  totalInsights?: number;
  onPageChange?: (page: number) => void;
}

export default function DataTable({
  insights,
  title = "Recent Data Insights",
  description = "Automatically generated from your datasets",
  onGenerateMore,
  onViewInsight,
  onStarInsight,
  onMoreOptions,
  isLoading = false,
  page = 1,
  totalPages = 3,
  totalInsights = 12,
  onPageChange
}: DataTableProps) {
  // Default insights if none provided
  const defaultInsights: InsightType[] = [
    {
      id: 1,
      type: "Trend",
      description: "User engagement peaks on Tuesdays and Wednesdays, dropping 32% on weekends",
      confidence: 86,
      source: "User Testing Data"
    },
    {
      id: 2,
      type: "Correlation",
      description: "Strong correlation (0.78) between color scheme satisfaction and overall brand perception",
      confidence: 92,
      source: "Design Survey Results"
    },
    {
      id: 3,
      type: "Anomaly",
      description: "Unusual drop in mobile engagement during 4-5pm on weekdays compared to other platforms",
      confidence: 64,
      source: "UX Metrics Q3 2023"
    }
  ];

  // Use provided insights or default
  const displayInsights = insights && insights.length > 0 ? insights : defaultInsights;

  // Get icon for insight type
  const getInsightIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'trend':
        return <ChartLine />;
      case 'correlation':
        return <Lightbulb />;
      case 'anomaly':
        return <AlertTriangle />;
      default:
        return <Zap />;
    }
  };

  // Get background color for insight type
  const getInsightIconBg = (type: string) => {
    switch (type.toLowerCase()) {
      case 'trend':
        return 'bg-blue-100 text-primary';
      case 'correlation':
        return 'bg-purple-100 text-accent';
      case 'anomaly':
        return 'bg-yellow-100 text-yellow-500';
      default:
        return 'bg-blue-100 text-primary';
    }
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    if (onPageChange && newPage > 0 && newPage <= totalPages) {
      onPageChange(newPage);
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <div>
            <CardTitle className="text-lg font-semibold text-neutral-800">{title}</CardTitle>
            <CardDescription className="text-neutral-500 text-sm">{description}</CardDescription>
          </div>
          <Button 
            className="px-3 py-1.5 rounded-lg bg-primary text-white text-sm"
            onClick={onGenerateMore}
          >
            <Zap className="mr-1.5" size={16} />
            Generate More
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-full divide-y divide-neutral-200">
            <thead>
              <tr>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Insight Type</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Description</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Confidence</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Source</th>
                <th className="px-3 py-3.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 bg-white">
              {isLoading ? (
                // Loading skeleton rows
                Array(3).fill(0).map((_, index) => (
                  <tr key={`loading-${index}`}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-lg bg-neutral-200 animate-pulse mr-3"></div>
                        <div className="h-5 bg-neutral-200 animate-pulse w-16 rounded"></div>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="h-5 bg-neutral-200 animate-pulse w-full rounded"></div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 h-2 rounded-full bg-neutral-200 animate-pulse"></div>
                        <div className="ml-2 h-5 bg-neutral-200 animate-pulse w-8 rounded"></div>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="h-5 bg-neutral-200 animate-pulse w-32 rounded"></div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <div className="h-6 w-6 bg-neutral-200 animate-pulse rounded"></div>
                        <div className="h-6 w-6 bg-neutral-200 animate-pulse rounded"></div>
                        <div className="h-6 w-6 bg-neutral-200 animate-pulse rounded"></div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                // Actual insight rows
                displayInsights.map((insight) => (
                  <tr key={insight.id}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-lg ${getInsightIconBg(insight.type)} flex items-center justify-center mr-3`}>
                          {getInsightIcon(insight.type)}
                        </div>
                        <span className="font-medium text-neutral-700">{insight.type}</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <span className="text-sm text-neutral-600">{insight.description}</span>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 h-2 rounded-full bg-neutral-200">
                          <div 
                            className={`h-2 rounded-full ${insight.confidence >= 75 ? 'bg-success' : 'bg-warning'}`} 
                            style={{ width: `${insight.confidence}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-neutral-700">{insight.confidence}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-neutral-600">
                      {insight.source}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-neutral-600">
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => onViewInsight && onViewInsight(insight.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`h-8 w-8 ${insight.starred ? 'text-yellow-500' : 'text-neutral-600'}`}
                          onClick={() => onStarInsight && onStarInsight(insight.id, !insight.starred)}
                        >
                          <Star className="h-4 w-4" fill={insight.starred ? "currentColor" : "none"} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => onMoreOptions && onMoreOptions(insight.id)}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
      
      <CardFooter className="pt-0">
        <div className="mt-4 flex items-center justify-between w-full">
          <p className="text-sm text-neutral-500">
            Showing {displayInsights.length} of {totalInsights} insights
          </p>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <Button 
                key={pageNum}
                variant={pageNum === page ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(pageNum)}
              >
                {pageNum}
              </Button>
            ))}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
