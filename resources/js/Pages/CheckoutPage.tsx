import { useState, useEffect, FormEvent, useMemo, Fragment } from 'react';
import { useForm, Link } from '@inertiajs/react';
import { useCartStore } from '@/store/useCartStore';
import { 
    MapPin, Phone, Mail, User as UserIcon, 
    ShieldCheck, Tag, ChevronRight, 
    ShoppingCart, ArrowLeft, CheckCircle2,
    Lock
} from 'lucide-react';

const ADDRESS_OPTIONS: Record<string, Record<string, string[]>> = {
    'Ha Noi': {
        'Ba Dinh': ['Phuc Xa', 'Truc Bach', 'Ngoc Ha'],
        'Dong Da': ['Cat Linh', 'Van Mieu', 'Quoc Tu Giam'],
        'Cau Giay': ['Dich Vong', 'Nghia Tan', 'Mai Dich'],
    },
    'Ho Chi Minh': {
        'District 1': ['Ben Nghe', 'Ben Thanh', 'Nguyen Thai Binh'],
        'District 3': ['Ward 6', 'Ward 7', 'Ward 8'],
        'District 7': ['Tan Phu', 'Tan Kieng', 'Tan Hung'],
    },
    'Da Nang': {
        'Hai Chau': ['Hai Chau I', 'Hai Chau II', 'Phuoc Ninh'],
        'Thanh Khe': ['Thac Gian', 'Vinh Trung', 'Chinh Gian'],
        'Son Tra': ['An Hai Bac', 'An Hai Tay', 'Nai Hien Dong'],
    },
};

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface CartItem {
    book_id: number;
    title: string;
    price: number;
    quantity: number;
}

export interface VoucherPreview {
    code: string;
    discount_amount: number;
}

export interface CheckoutPageProps {
    user: User;
    cartItems: CartItem[];
    subtotal: number;
    shippingFee: number;
    voucherPreview?: VoucherPreview;
}

export default function CheckoutPage({
    user,
    cartItems,
    subtotal,
    shippingFee,
    voucherPreview
}: CheckoutPageProps) {
    const [localVoucher, setLocalVoucher] = useState<string>(voucherPreview?.code || '');
    const storeItems = useCartStore((state) => state.items);
    const clearCart = useCartStore((state) => state.clearCart);

    const effectiveCartItems: CartItem[] = useMemo(() => {
        if (storeItems.length) {
            return storeItems.map((item) => ({
                book_id: item.id,
                title: item.title,
                price: item.price,
                quantity: item.quantity,
            }));
        }

        return cartItems;
    }, [storeItems, cartItems]);

    const effectiveSubtotal = effectiveCartItems.reduce(
        (sum, item) => sum + (item.price * item.quantity),
        0
    ) || subtotal;

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        idempotency_key: '',
        receiver_name: '',
        receiver_email: '',
        receiver_phone: '',
        shipping_city: '',
        shipping_district: '',
        shipping_ward: '',
        shipping_address_line: '',
        shipping_address: '',
        cart_items: effectiveCartItems.map(item => ({
            book_id: item.book_id,
            quantity: item.quantity
        })),
        voucher_code: voucherPreview?.code || ''
    });

    useEffect(() => {
        setData('idempotency_key', crypto.randomUUID());
    }, []);

    useEffect(() => {
        const nextCartItems = effectiveCartItems.map((item) => ({
            book_id: item.book_id,
            quantity: item.quantity,
        }));

        const current = JSON.stringify(data.cart_items);
        const next = JSON.stringify(nextCartItems);

        if (current !== next) {
            setData('cart_items', nextCartItems);
        }
    }, [effectiveCartItems]);

    useEffect(() => {
        const addressParts = [data.shipping_address_line, data.shipping_ward, data.shipping_district, data.shipping_city]
            .map((item) => item.trim())
            .filter((item) => item.length > 0);

        const fullAddress = addressParts.join(', ');

        if (data.shipping_address !== fullAddress) {
            setData('shipping_address', fullAddress);
        }
    }, [data.shipping_city, data.shipping_district, data.shipping_ward, data.shipping_address_line]);

    const districts = data.shipping_city ? Object.keys(ADDRESS_OPTIONS[data.shipping_city]) : [];
    const wards = (data.shipping_city && data.shipping_district)
        ? ADDRESS_OPTIONS[data.shipping_city][data.shipping_district]
        : [];

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        clearErrors();
        post('/checkout', {
            preserveScroll: true,
            onSuccess: () => {
                clearCart();
            },
        });
    };

    const handleApplyVoucher = () => {
        setData('voucher_code', localVoucher);
    };

    const finalAmount = Math.max(effectiveSubtotal - (voucherPreview?.discount_amount || 0), 0) + shippingFee;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const inputClasses = (hasError: boolean) => `
        w-full rounded-xl border bg-slate-50 px-4 py-3 pl-11 text-sm font-semibold text-slate-900 
        transition-all duration-200 outline-none
        ${hasError 
            ? 'border-red-300 ring-2 ring-red-100 focus:border-red-500 focus:bg-white focus:ring-red-200' 
            : 'border-slate-200 hover:border-slate-300 focus:border-[var(--store-primary)] focus:bg-white focus:ring-4 focus:ring-[var(--store-primary)]/10'
        }
    `;

    const selectClasses = (hasError: boolean) => `
        w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 
        transition-all duration-200 outline-none appearance-none disabled:opacity-50
        ${hasError 
            ? 'border-red-300 ring-2 ring-red-100 focus:border-red-500 focus:bg-white focus:ring-red-200' 
            : 'border-slate-200 hover:border-slate-300 focus:border-[var(--store-primary)] focus:bg-white focus:ring-4 focus:ring-[var(--store-primary)]/10'
        }
    `;

    return (
        <div className="min-h-screen bg-slate-50 selection:bg-[var(--store-primary)]/20 selection:text-[var(--store-primary-dark)]">
            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-2 group">
                        <ArrowLeft className="text-slate-400 group-hover:text-slate-600 transition-colors" size={20} />
                        <span className="font-bold text-slate-600 group-hover:text-slate-900 transition-colors hidden sm:block">Tiếp tục mua hàng</span>
                    </Link>
                    <div className="flex items-center gap-2 font-black text-xl tracking-tight text-[var(--store-primary)]">
                        <Lock size={20} className="text-[var(--store-primary)]" />
                        Thanh Toán An Toàn
                    </div>
                    <div className="w-[120px] hidden sm:block"></div> {/* Spacer for centering */}
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Breadcrumbs */}
                <div className="mb-8 flex items-center justify-center gap-2 sm:gap-4 text-sm font-semibold">
                    <span className="flex items-center gap-2 text-slate-400">
                        <ShoppingCart size={18} /> <span className="hidden sm:inline">Giỏ hàng</span>
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                    <span className="flex items-center gap-2 text-[var(--store-primary)] bg-[var(--store-primary)]/10 px-3 py-1.5 rounded-full">
                        <MapPin size={18} /> Thanh toán
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                    <span className="flex items-center gap-2 text-slate-400">
                        <CheckCircle2 size={18} /> <span className="hidden sm:inline">Hoàn tất</span>
                    </span>
                </div>

                {(errors.cart_items || Object.keys(errors).length > 0) && (
                    <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                                <span className="text-xl font-bold">!</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-red-800">Xin vui lòng kiểm tra lại thông tin:</h3>
                                <ul className="mt-2 text-sm text-red-700 list-inside list-disc space-y-1">
                                    {errors.cart_items && <li>{errors.cart_items}</li>}
                                    {Object.entries(errors).map(([key, value]) => (
                                        !['cart_items'].includes(key) && <li key={key}>{value}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
                    {/* Left Column: Form */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 relative overflow-hidden">
                            {/* Decorative blur */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--store-primary)]/5 rounded-full blur-3xl pointer-events-none"></div>

                            <h2 className="mb-6 flex items-center gap-3 text-xl font-black text-slate-900 border-b border-slate-100 pb-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--store-primary)]/10 text-[var(--store-primary)]">
                                    <UserIcon size={18} />
                                </div>
                                Thông tin liên hệ
                            </h2>
                            
                            <div className="grid grid-cols-1 gap-5">
                                <div className="relative">
                                    <label className="mb-1.5 block text-sm font-bold text-slate-700">Họ và tên</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <UserIcon size={18} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={data.receiver_name}
                                            onChange={e => setData('receiver_name', e.target.value)}
                                            className={inputClasses(!!errors.receiver_name)}
                                            placeholder="Nhập họ và tên người nhận"
                                        />
                                    </div>
                                    {errors.receiver_name && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><span>✦</span> {errors.receiver_name}</p>}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="relative">
                                        <label className="mb-1.5 block text-sm font-bold text-slate-700">Email</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <Mail size={18} className="text-slate-400" />
                                            </div>
                                            <input
                                                type="email"
                                                value={data.receiver_email}
                                                onChange={e => setData('receiver_email', e.target.value)}
                                                className={inputClasses(!!errors.receiver_email)}
                                                placeholder="Email nhận thông báo"
                                            />
                                        </div>
                                        {errors.receiver_email && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><span>✦</span> {errors.receiver_email}</p>}
                                    </div>

                                    <div className="relative">
                                        <label className="mb-1.5 block text-sm font-bold text-slate-700">Số điện thoại</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <Phone size={18} className="text-slate-400" />
                                            </div>
                                            <input
                                                type="tel"
                                                value={data.receiver_phone}
                                                onChange={e => setData('receiver_phone', e.target.value)}
                                                placeholder="VD: 0912345678"
                                                className={inputClasses(!!errors.receiver_phone)}
                                            />
                                        </div>
                                        {errors.receiver_phone && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><span>✦</span> {errors.receiver_phone}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 relative overflow-hidden">
                            <h2 className="mb-6 flex items-center gap-3 text-xl font-black text-slate-900 border-b border-slate-100 pb-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--store-primary)]/10 text-[var(--store-primary)]">
                                    <MapPin size={18} />
                                </div>
                                Địa chỉ nhận hàng
                            </h2>
                            
                            <div className="grid grid-cols-1 gap-5">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="relative">
                                        <label className="mb-1.5 block text-xs font-bold text-slate-500 uppercase tracking-wider">Tỉnh/Thành</label>
                                        <div className="relative">
                                            <select
                                                value={data.shipping_city}
                                                onChange={(e) => {
                                                    setData('shipping_city', e.target.value);
                                                    setData('shipping_district', '');
                                                    setData('shipping_ward', '');
                                                }}
                                                className={selectClasses(!!errors.shipping_city)}
                                            >
                                                <option value="">Chọn Tỉnh/Thành</option>
                                                {Object.keys(ADDRESS_OPTIONS).map((city) => (
                                                    <option key={city} value={city}>{city}</option>
                                                ))}
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                                                <ChevronRight size={16} className="rotate-90" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <label className="mb-1.5 block text-xs font-bold text-slate-500 uppercase tracking-wider">Quận/Huyện</label>
                                        <div className="relative">
                                            <select
                                                value={data.shipping_district}
                                                onChange={(e) => {
                                                    setData('shipping_district', e.target.value);
                                                    setData('shipping_ward', '');
                                                }}
                                                disabled={!data.shipping_city}
                                                className={selectClasses(!!errors.shipping_district)}
                                            >
                                                <option value="">Chọn Quận/Huyện</option>
                                                {districts.map((district) => (
                                                    <option key={district} value={district}>{district}</option>
                                                ))}
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                                                <ChevronRight size={16} className="rotate-90" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <label className="mb-1.5 block text-xs font-bold text-slate-500 uppercase tracking-wider">Phường/Xã</label>
                                        <div className="relative">
                                            <select
                                                value={data.shipping_ward}
                                                onChange={(e) => setData('shipping_ward', e.target.value)}
                                                disabled={!data.shipping_district}
                                                className={selectClasses(!!errors.shipping_ward)}
                                            >
                                                <option value="">Chọn Phường/Xã</option>
                                                {wards.map((ward) => (
                                                    <option key={ward} value={ward}>{ward}</option>
                                                ))}
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                                                <ChevronRight size={16} className="rotate-90" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-2 text-red-500 text-xs font-semibold">
                                    {errors.shipping_city || errors.shipping_district || errors.shipping_ward}
                                </div>

                                <div className="relative">
                                    <label className="mb-1.5 block text-sm font-bold text-slate-700">Địa chỉ cụ thể</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <MapPin size={18} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={data.shipping_address_line}
                                            onChange={e => setData('shipping_address_line', e.target.value)}
                                            className={inputClasses(!!errors.shipping_address_line)}
                                            placeholder="Số nhà, tên tòa nhà, tên đường..."
                                        />
                                    </div>
                                    {errors.shipping_address_line && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><span>✦</span> {errors.shipping_address_line}</p>}
                                </div>

                                {data.shipping_address && (
                                    <div className="rounded-xl border border-[var(--store-primary)]/20 bg-[var(--store-primary)]/5 p-4 flex gap-3 text-sm">
                                        <MapPin size={20} className="text-[var(--store-primary)] shrink-0 mt-0.5" />
                                        <p className="font-semibold text-slate-800 leading-relaxed">
                                            Giao đến: <br className="sm:hidden" />
                                            <span className="font-black text-[var(--store-primary)]">{data.shipping_address}</span>
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Order Items Summary for Mobile (Hidden on large screens, or we can just keep one list on the right. Usually it's nice to see items) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:hidden">
                            <h2 className="mb-4 text-lg font-black text-slate-900 border-b border-slate-100 pb-3">Sản phẩm ({effectiveCartItems.length})</h2>
                            <ul className="divide-y divide-slate-100">
                                {effectiveCartItems.map((item) => (
                                    <li key={item.book_id} className="py-3 flex justify-between gap-4">
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-slate-900 line-clamp-2">{item.title}</p>
                                            <p className="text-xs text-slate-500 mt-1">SL: {item.quantity}</p>
                                        </div>
                                        <div className="font-bold text-slate-900 shrink-0">
                                            {formatCurrency(item.price * item.quantity)}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: Order Summary & Checkout Action */}
                    <div className="lg:col-span-5 mt-8 lg:mt-0">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 lg:sticky lg:top-24 overflow-hidden">
                            <div className="bg-slate-900 px-6 py-5 text-white">
                                <h2 className="text-xl font-black flex items-center gap-2">
                                    <ShoppingCart size={20} />
                                    Tóm tắt Đơn hàng
                                </h2>
                                <p className="text-slate-400 text-sm mt-1">{effectiveCartItems.length} sản phẩm trong giỏ</p>
                            </div>
                            
                            <div className="p-6">
                                {/* Order List Desktop */}
                                <div className="hidden lg:block mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    <ul className="divide-y divide-slate-100">
                                        {effectiveCartItems.map((item) => (
                                            <li key={item.book_id} className="py-3 flex justify-between gap-4">
                                                <div className="flex-1">
                                                    <p className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">{item.title}</p>
                                                    <p className="text-xs text-slate-500 mt-1">Số lượng: {item.quantity} x {formatCurrency(item.price)}</p>
                                                </div>
                                                <div className="font-black text-[var(--store-primary-dark)] shrink-0">
                                                    {formatCurrency(item.price * item.quantity)}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-1 flex gap-1">
                                    <div className="relative flex-1">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Tag size={16} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Mã giảm giá..."
                                            value={localVoucher}
                                            onChange={e => setLocalVoucher(e.target.value.toUpperCase())}
                                            className="w-full rounded-lg bg-transparent py-2.5 pl-10 pr-3 text-sm font-bold uppercase tracking-wider text-slate-900 outline-none placeholder:text-slate-400 placeholder:normal-case placeholder:font-normal"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleApplyVoucher}
                                        className="shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-slate-800 hover:shadow-md active:scale-95 disabled:opacity-50"
                                        disabled={!localVoucher}
                                    >
                                        Áp dụng
                                    </button>
                                </div>

                                <dl className="space-y-4 text-sm mb-6 border-b border-slate-100 pb-6">
                                    <div className="flex justify-between items-center text-slate-600">
                                        <dt className="font-semibold">Tạm tính</dt>
                                        <dd className="font-bold text-slate-900">{formatCurrency(effectiveSubtotal)}</dd>
                                    </div>
                                    <div className="flex justify-between items-center text-slate-600">
                                        <dt className="font-semibold">Phí vận chuyển</dt>
                                        <dd className="font-bold text-slate-900">{formatCurrency(shippingFee)}</dd>
                                    </div>
                                    {voucherPreview && (
                                        <div className="flex justify-between items-center rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700 mt-2">
                                            <dt className="font-bold flex items-center gap-1.5"><Tag size={16} /> {voucherPreview.code}</dt>
                                            <dd className="font-black">-{formatCurrency(voucherPreview.discount_amount)}</dd>
                                        </div>
                                    )}
                                </dl>
                                
                                <div className="flex justify-between items-end mb-6 border-t border-slate-100 pt-6">
                                    <dt className="text-sm font-bold text-slate-500 uppercase tracking-wider">Tổng thanh toán</dt>
                                    <dd className="text-2xl lg:text-3xl font-black text-[var(--store-primary)]">{formatCurrency(finalAmount)}</dd>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || !data.idempotency_key}
                                    className={`relative w-full overflow-hidden rounded-xl bg-[var(--store-primary)] px-4 py-4 text-center font-black text-white shadow-lg shadow-[var(--store-primary)]/30 transition-all duration-300 hover:bg-[var(--store-primary-dark)] hover:shadow-xl hover:shadow-[var(--store-primary)]/40 active:scale-[0.98] ${
                                        processing || !data.idempotency_key ? 'opacity-75 grayscale cursor-not-allowed pointer-events-none' : ''
                                    }`}
                                >
                                    {processing ? (
                                        <span className="flex items-center justify-center gap-3">
                                            <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            ĐANG XỬ LÝ...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2 text-lg">
                                            XÁC NHẬN ĐẶT HÀNG <ChevronRight size={20} />
                                        </span>
                                    )}

                                    {/* Shimmer effect */}
                                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                                </button>
                                
                                <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
                                    <ShieldCheck size={16} className="text-emerald-500" />
                                    Mọi thông tin thanh toán của bạn đều được bảo mật.
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </main>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }
                
                @keyframes shimmer {
                    100% {
                        transform: translateX(100%);
                    }
                }
            `}</style>
        </div>
    );
}
