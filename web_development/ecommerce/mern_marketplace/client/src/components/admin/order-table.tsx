import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Order, OrderItem, Product } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface OrderTableProps {
  orders: Order[];
  isLoading: boolean;
}

interface OrderDetails {
  order: Order;
  items: {
    orderItem: OrderItem;
    product: Product;
  }[];
}

// Define the status badge colors
const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-400 text-yellow-800';
    case 'processing':
      return 'bg-blue-400 text-blue-800';
    case 'shipped':
      return 'bg-purple-400 text-purple-800';
    case 'delivered':
      return 'bg-green-400 text-green-800';
    case 'cancelled':
      return 'bg-red-400 text-red-800';
    default:
      return 'bg-gray-400 text-gray-800';
  }
};

const OrderTable = ({ orders, isLoading }: OrderTableProps) => {
  const { toast } = useToast();
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  
  // Fetch order details when an order is selected
  const {
    data: orderDetails,
    isLoading: isOrderDetailsLoading
  } = useQuery<OrderDetails>({
    queryKey: [`/api/orders/${selectedOrderId}`],
    enabled: !!selectedOrderId,
  });
  
  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number, status: string }) => {
      setIsUpdatingStatus(true);
      return apiRequest("PUT", `/api/admin/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orders/${selectedOrderId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Status updated",
        description: "The order status has been updated successfully",
      });
      setIsUpdatingStatus(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating status",
        description: error.message,
        variant: "destructive",
      });
      setIsUpdatingStatus(false);
    },
  });
  
  const handleStatusChange = (status: string) => {
    if (selectedOrderId) {
      updateStatusMutation.mutate({ orderId: selectedOrderId, status });
    }
  };
  
  const handleViewOrder = (orderId: number) => {
    setSelectedOrderId(orderId);
  };
  
  const handleCloseDialog = () => {
    setSelectedOrderId(null);
  };
  
  return (
    <div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <p className="text-muted-foreground">No orders found</p>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">#{order.id}</TableCell>
                  <TableCell>User #{order.userId}</TableCell>
                  <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge className={getStatusBadgeColor(order.status)}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>${order.total.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleViewOrder(order.id)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrderId} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              {orderDetails ? `Order #${orderDetails.order.id} placed on ${new Date(orderDetails.order.createdAt).toLocaleString()}` : 'Loading order details...'}
            </DialogDescription>
          </DialogHeader>
          
          {isOrderDetailsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : orderDetails ? (
            <div className="space-y-6">
              {/* Order Status */}
              <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Order Status</h3>
                  <Badge className={getStatusBadgeColor(orderDetails.order.status)}>
                    {orderDetails.order.status.charAt(0).toUpperCase() + orderDetails.order.status.slice(1)}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Select 
                    defaultValue={orderDetails.order.status}
                    onValueChange={handleStatusChange}
                    disabled={isUpdatingStatus}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Change status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  {isUpdatingStatus && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
              </div>
              
              {/* Customer & Shipping Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2">Customer Information</h3>
                  <p className="text-sm">User ID: {orderDetails.order.userId}</p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Shipping Address</h3>
                  <p className="text-sm">
                    {orderDetails.order.shippingAddress},
                    {orderDetails.order.shippingCity}, 
                    {orderDetails.order.shippingState} {orderDetails.order.shippingZipCode},
                    {orderDetails.order.shippingCountry}
                  </p>
                </div>
              </div>
              
              {/* Order Items */}
              <div>
                <h3 className="font-medium mb-4">Order Items</h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderDetails.items.map(({ orderItem, product }) => (
                        <TableRow key={orderItem.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded overflow-hidden bg-gray-100">
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-medium">{product.name}</p>
                                <p className="text-sm text-gray-500">ID: {product.id}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>${orderItem.price.toFixed(2)}</TableCell>
                          <TableCell>{orderItem.quantity}</TableCell>
                          <TableCell className="text-right font-medium">
                            ${(orderItem.price * orderItem.quantity).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Order Summary */}
                      <TableRow>
                        <TableCell colSpan={3} className="text-right font-bold">
                          Total
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          ${orderDetails.order.total.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center py-8 text-gray-500">Failed to load order details</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderTable;
