import React from 'react';
import axios from 'axios';

const Checkout = () => {
    const handlePayment = async () => {
        try {
            // Step 1: Get payment order from backend
            const { data } = await axios.post('/api/payment/create-order', {
                amount: 50000, // Amount in paisa (₹500)
                currency: 'INR',
                receipt: 'order_rcptid_11',
            });

            const options = {
                key: 'YOUR_RAZORPAY_KEY_ID', // Replace with your Razorpay Key ID
                amount: data.amount,
                currency: data.currency,
                name: 'Apna Store',
                description: 'Order Payment',
                image: '/logo.png',
                order_id: data.id,
                handler: async function (response) {
                    alert('Payment successful: ' + response.razorpay_payment_id);

                    await axios.post('/api/orders/create', {
                        userId: '1234567890', // Use actual logged-in user ID
                        products: [
                            {
                                product: 'PRODUCT_ID_HERE',
                                quantity: 1,
                            },
                        ],
                        totalAmount: data.amount,
                        shippingInfo: {
                            address: 'Sample Address',
                            city: 'City Name',
                            pinCode: '123456',
                            state: 'State',
                            phone: '9999999999',
                        },
                        razorpayOrderId: data.id,
                        razorpayPaymentId: response.razorpay_payment_id,
                    });

                    // Navigate to order success page
                    window.location.href = '/order-success';
                },
                prefill: {
                    name: 'Test User',
                    email: 'test@example.com',
                    contact: '9999999999',
                },
                theme: {
                    color: '#3399cc',
                },
            };

            const razor = new window.Razorpay(options);
            razor.open();
        } catch (error) {
            console.error('Payment Error', error);
            alert('Payment failed');
        }
    };

    return (
        <div className="p-4">
            <h2 className="text-xl font-bold mb-2">Checkout</h2>
            <button
                onClick={handlePayment}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
                Pay ₹500 with Razorpay
            </button>
        </div>
    );
};

export default Checkout;
