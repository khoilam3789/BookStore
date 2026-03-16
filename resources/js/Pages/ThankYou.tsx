import { Link } from '@inertiajs/react';

export default function ThankYou({ order }: { order: any }) {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center font-sans">
            <svg
                className="mx-auto h-16 w-16 text-green-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                />
            </svg>
            <h2 className="mt-4 text-3xl font-extrabold text-gray-900">
                Đặt hàng thành công!
            </h2>
            <p className="mt-2 text-lg text-gray-500">
                Mã đơn hàng của bạn là: <span className="font-bold">#{order.id}</span>
            </p>
            <p className="mt-1 text-sm text-gray-500">
                Cảm ơn bạn đã mua hàng tại Minh Long Book. Mã giao dịch: {order.idempotency_key}
            </p>
            <div className="mt-8">
                <Link
                    href="/"
                    className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                >
                    Tiếp tục mua sắm
                </Link>
            </div>
        </div>
    );
}
