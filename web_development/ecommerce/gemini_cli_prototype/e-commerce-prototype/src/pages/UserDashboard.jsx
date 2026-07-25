import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`${active
      ? 'border-blue-500 text-blue-600'
      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
  >
    {children}
  </button>
);

const OrderCard = ({ order }) => (
  <div className="bg-white shadow rounded-lg overflow-hidden">
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">Order #{order.id}</h4>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
          order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
          order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {order.status}
        </span>
      </div>
      <div className="mt-4 text-sm text-gray-500">
        <p>Order Date: {order.date}</p>
        <p>Total: ${order.total.toFixed(2)}</p>
      </div>
      <div className="mt-6">
        <Link
          to={`/order/${order.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          View Order Details
        </Link>
      </div>
    </div>
  </div>
);

const AddressCard = ({ address, isDefault }) => (
  <div className="bg-white shadow rounded-lg overflow-hidden">
    <div className="p-4 sm:p-6">
      {isDefault && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mb-4">
          Default Address
        </span>
      )}
      <address className="not-italic text-sm text-gray-500">
        <p className="font-medium text-gray-900">{address.name}</p>
        <p>{address.street}</p>
        <p>{address.city}, {address.state} {address.zip}</p>
        <p>{address.country}</p>
      </address>
      <div className="mt-4 flex space-x-3">
        <button className="text-sm font-medium text-blue-600 hover:text-blue-500">Edit</button>
        <button className="text-sm font-medium text-red-600 hover:text-red-500">Delete</button>
      </div>
    </div>
  </div>
);

const PaymentMethodCard = ({ payment, isDefault }) => (
  <div className="bg-white shadow rounded-lg overflow-hidden">
    <div className="p-4 sm:p-6">
      {isDefault && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mb-4">
          Default Payment
        </span>
      )}
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-900">{payment.cardType}</p>
          <p className="text-sm text-gray-500">Ending in {payment.lastFour}</p>
          <p className="text-sm text-gray-500">Expires {payment.expiry}</p>
        </div>
      </div>
      <div className="mt-4 flex space-x-3">
        <button className="text-sm font-medium text-blue-600 hover:text-blue-500">Edit</button>
        <button className="text-sm font-medium text-red-600 hover:text-red-500">Delete</button>
      </div>
    </div>
  </div>
);

const WishlistItem = ({ item }) => (
  <div className="group relative bg-white shadow rounded-lg overflow-hidden">
    <div className="aspect-w-4 aspect-h-3">
      <img
        src={item.image}
        alt={item.name}
        className="w-full h-full object-center object-cover group-hover:opacity-75"
      />
    </div>
    <div className="p-4">
      <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
      <p className="mt-1 text-sm text-gray-500">${item.price.toFixed(2)}</p>
      <div className="mt-4 flex space-x-3">
        <button className="flex-1 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-md">
          Add to Cart
        </button>
        <button className="text-sm font-medium text-red-600 hover:text-red-500 py-2 px-4">
          Remove
        </button>
      </div>
    </div>
  </div>
);

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');

  // Placeholder data
  const orders = [
    { id: '1234', date: '2024-01-15', total: 99.99, status: 'Delivered' },
    { id: '1235', date: '2024-01-10', total: 149.99, status: 'Processing' },
  ];

  const addresses = [
    { id: 1, name: 'John Doe', street: '123 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'USA' },
    { id: 2, name: 'John Doe', street: '456 Park Ave', city: 'Los Angeles', state: 'CA', zip: '90001', country: 'USA' },
  ];

  const payments = [
    { id: 1, cardType: 'Visa', lastFour: '4242', expiry: '12/24' },
    { id: 2, cardType: 'Mastercard', lastFour: '5555', expiry: '10/25' },
  ];

  const wishlist = [
    { id: 1, name: 'Product A', price: 29.99, image: 'https://via.placeholder.com/300x200?text=Product+A' },
    { id: 2, name: 'Product B', price: 39.99, image: 'https://via.placeholder.com/300x200?text=Product+B' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900">My Account</h1>

      <div className="mt-8 border-b border-gray-200">
        <div className="-mb-px flex space-x-8">
          <TabButton
            active={activeTab === 'orders'}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </TabButton>
          <TabButton
            active={activeTab === 'addresses'}
            onClick={() => setActiveTab('addresses')}
          >
            Addresses
          </TabButton>
          <TabButton
            active={activeTab === 'payments'}
            onClick={() => setActiveTab('payments')}
          >
            Payment Methods
          </TabButton>
          <TabButton
            active={activeTab === 'wishlist'}
            onClick={() => setActiveTab('wishlist')}
          >
            Wishlist
          </TabButton>
        </div>
      </div>

      <div className="mt-8">
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div>
            <div className="flex justify-end mb-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                Add New Address
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {addresses.map((address, index) => (
                <AddressCard key={address.id} address={address} isDefault={index === 0} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div>
            <div className="flex justify-end mb-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                Add New Payment Method
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {payments.map((payment, index) => (
                <PaymentMethodCard key={payment.id} payment={payment} isDefault={index === 0} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map(item => (
              <WishlistItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;