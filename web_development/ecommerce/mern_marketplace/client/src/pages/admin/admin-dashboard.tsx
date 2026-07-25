import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Activity,
  CreditCard,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AdminLayout from "@/components/layout/admin-layout";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

// Mocked chart data (in a real app, this would come from the API)
const chartData = [
  { name: "Jan", total: 1200 },
  { name: "Feb", total: 1800 },
  { name: "Mar", total: 2200 },
  { name: "Apr", total: 2600 },
  { name: "May", total: 3200 },
  { name: "Jun", total: 3500 },
  { name: "Jul", total: 4000 },
];

const AdminDashboard = () => {
  // Fetch summary data
  const { data: summary, isLoading } = useQuery({
    queryKey: ["/api/admin/summary"],
    queryFn: async () => {
      try {
        // In a real implementation, this would be an API call
        // Mocking data for demonstration purposes
        return {
          totalOrders: 256,
          totalRevenue: 12586.94,
          totalProducts: 128,
          totalUsers: 450,
          pendingOrders: 12,
          lowStockProducts: 8,
          latestOrders: [
            { id: 1, userId: 102, total: 199.99, status: "pending", createdAt: new Date().toISOString() },
            { id: 2, userId: 105, total: 349.98, status: "shipped", createdAt: new Date().toISOString() },
            { id: 3, userId: 108, total: 129.95, status: "delivered", createdAt: new Date().toISOString() },
            { id: 4, userId: 103, total: 99.99, status: "processing", createdAt: new Date().toISOString() },
          ],
        };
      } catch (error) {
        console.error("Error fetching admin summary:", error);
        throw error;
      }
    },
    placeholderData: {
      totalOrders: 0,
      totalRevenue: 0,
      totalProducts: 0,
      totalUsers: 0,
      pendingOrders: 0,
      lowStockProducts: 0,
      latestOrders: [],
    },
  });

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center space-x-2">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">${summary?.totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  +20.1% from last month
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary?.totalOrders}</div>
                <div className="flex items-center">
                  <span className="text-xs text-muted-foreground">
                    {summary?.pendingOrders} pending orders
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary?.totalProducts}</div>
                <div className="flex items-center">
                  <span className="text-xs text-muted-foreground">
                    {summary?.lowStockProducts} low stock items
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">{summary?.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  +18% from last month
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
        {/* Sales overview */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  formatter={(value: number) => [`$${value}`, 'Revenue']}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Bar
                  dataKey="total"
                  fill="currentColor"
                  radius={[4, 4, 0, 0]}
                  className="fill-primary"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              {isLoading ? 'Loading...' : `You have ${summary?.pendingOrders} pending orders`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {summary?.latestOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">Order #{order.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`px-2 py-1 text-xs rounded-full 
                        ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                          order.status === 'processing' ? 'bg-blue-100 text-blue-800' : 
                          order.status === 'shipped' ? 'bg-purple-100 text-purple-800' : 
                          'bg-green-100 text-green-800'}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </div>
                      <p className="text-sm font-medium">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
                
                <div className="mt-4 pt-4 border-t">
                  <Link href="/admin/orders" className="text-sm text-primary font-medium hover:underline">
                    View all orders
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-3 mt-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <Link href="/admin/products/new">
                <div className="flex items-center p-2 rounded-md hover:bg-gray-100">
                  <Package className="mr-2 h-4 w-4 text-primary" />
                  <span className="text-sm">Add New Product</span>
                </div>
              </Link>
              <Link href="/admin/orders">
                <div className="flex items-center p-2 rounded-md hover:bg-gray-100">
                  <CreditCard className="mr-2 h-4 w-4 text-primary" />
                  <span className="text-sm">Process Orders</span>
                </div>
              </Link>
              <Link href="/admin/products">
                <div className="flex items-center p-2 rounded-md hover:bg-gray-100">
                  <Activity className="mr-2 h-4 w-4 text-primary" />
                  <span className="text-sm">View Inventory</span>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
