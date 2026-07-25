import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DownloadIcon, Filter, ChevronDown } from "lucide-react";
import Chart from "chart.js/auto";

interface MainChartProps {
  title?: string;
  description?: string;
  chartData?: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      borderColor: string;
      backgroundColor: string;
      tension?: number;
      fill?: boolean;
    }>;
  };
  isLoading?: boolean;
}

export default function MainChart({ 
  title = "User Engagement Metrics", 
  description = "Showing data from May 1 - July 31, 2023", 
  chartData,
  isLoading = false 
}: MainChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  // Default data if none is provided
  const defaultData = {
    labels: ['May', 'June', 'July', 'August', 'September', 'October', 'November'],
    datasets: [
      {
        label: 'Active Users',
        data: [1200, 1900, 2400, 2800, 2600, 3100, 3500],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Engagement Rate',
        data: [58, 65, 75, 72, 68, 76, 82],
        borderColor: '#10B981',
        backgroundColor: 'transparent',
        tension: 0.4
      },
      {
        label: 'Time Spent (min)',
        data: [3.2, 3.8, 4.3, 4.1, 3.9, 4.5, 4.8],
        borderColor: '#8B5CF6',
        backgroundColor: 'transparent',
        tension: 0.4
      }
    ]
  };

  // Determine which data to use
  const data = chartData || defaultData;

  useEffect(() => {
    if (chartRef.current && !isLoading) {
      // Destroy existing chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      // Create new chart
      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        chartInstance.current = new Chart(ctx, {
          type: 'line',
          data: data,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                mode: 'index',
                intersect: false
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: {
                  drawBorder: false
                }
              },
              x: {
                grid: {
                  display: false,
                  drawBorder: false
                }
              }
            }
          }
        });
      }
    }

    // Cleanup function
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data, isLoading]);

  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="pb-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <CardTitle className="text-lg font-semibold text-neutral-800">{title}</CardTitle>
            <CardDescription className="text-neutral-500 text-sm">{description}</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="h-9">
              <DownloadIcon className="mr-1.5" size={16} />
              Export
            </Button>
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="mr-1.5" size={16} />
              Filter
              <ChevronDown className="ml-1.5" size={14} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          // Loading skeleton
          <div className="w-full h-80 bg-neutral-100 animate-pulse rounded-lg"></div>
        ) : (
          <>
            <div className="w-full h-80">
              <canvas ref={chartRef} id="mainChart"></canvas>
            </div>
            <div className="flex items-center justify-center mt-6 space-x-6">
              {data.datasets.map((dataset, index) => (
                <div key={index} className="flex items-center">
                  <span 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: dataset.borderColor }}
                  ></span>
                  <span className="text-sm text-neutral-600">{dataset.label}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
