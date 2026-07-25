import { User, Clock, CheckCircle, Database } from "lucide-react";

interface StatItem {
  label: string;
  value: string;
  change: {
    value: string;
    positive: boolean;
  };
  icon: React.ReactNode;
  iconBgColor: string;
}

interface QuickStatsProps {
  stats: StatItem[];
  isLoading?: boolean;
}

export default function QuickStats({ stats, isLoading = false }: QuickStatsProps) {
  // Define default stats
  const defaultStats: StatItem[] = [
    {
      label: "Total Users",
      value: "2,543",
      change: {
        value: "12.5% from last month",
        positive: true,
      },
      icon: <User className="text-primary" />,
      iconBgColor: "bg-blue-100",
    },
    {
      label: "Avg. Session Duration",
      value: "4.3 min",
      change: {
        value: "3.2% from last month",
        positive: false,
      },
      icon: <Clock className="text-secondary" />,
      iconBgColor: "bg-green-100",
    },
    {
      label: "Completion Rate",
      value: "68.7%",
      change: {
        value: "5.1% from last month",
        positive: true,
      },
      icon: <CheckCircle className="text-accent" />,
      iconBgColor: "bg-purple-100",
    },
    {
      label: "Data Points",
      value: "128,392",
      change: {
        value: "24.8% from last month",
        positive: true,
      },
      icon: <Database className="text-yellow-500" />,
      iconBgColor: "bg-yellow-100",
    },
  ];

  // Use provided stats or default
  const displayStats = stats && stats.length > 0 ? stats : defaultStats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {isLoading ? (
        // Loading skeleton
        Array(4)
          .fill(0)
          .map((_, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="space-y-2 w-full">
                  <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
                  <div className="h-6 bg-neutral-200 rounded w-1/3"></div>
                  <div className="h-4 bg-neutral-200 rounded w-2/3"></div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-neutral-200"></div>
              </div>
            </div>
          ))
      ) : (
        // Actual stats
        displayStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-neutral-500 text-sm font-medium">{stat.label}</p>
                <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                <p className={`text-sm font-medium mt-1.5 ${
                  stat.change.positive ? "text-success" : "text-danger"
                }`}>
                  {stat.change.positive ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="inline h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="inline h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                  {stat.change.value}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.iconBgColor} flex items-center justify-center`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
