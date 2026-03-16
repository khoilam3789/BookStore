export default function Welcome() {
    return (
        <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
            <div className="max-w-xl text-center space-y-4">
                <h1 className="text-3xl font-bold text-slate-900">BookStore</h1>
                <p className="text-slate-600">Ung dung Laravel + Inertia + React da san sang.</p>
                <a
                    href="/test-checkout"
                    className="inline-flex items-center rounded-md bg-red-600 px-4 py-2 text-white font-semibold hover:bg-red-700"
                >
                    Mo trang checkout
                </a>
            </div>
        </main>
    );
}
