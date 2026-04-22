import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 text-xl font-semibold text-blue-700">
          <span className="inline-block w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700"></span>
          SecureBank
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <span className="text-slate-600">Hi, {user.name}</span>
              <button onClick={handleLogout} className="px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-700 hover:text-blue-700">Login</Link>
              <Link href="/register" className="px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
