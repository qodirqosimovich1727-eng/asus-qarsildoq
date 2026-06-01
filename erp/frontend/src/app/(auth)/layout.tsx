export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">ERP Platform</h1>
          <p className="mt-2 text-primary-200">Enterprise Resource Planning</p>
        </div>
        <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-xl p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
