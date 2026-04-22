interface AlertProps {
  kind: "success" | "error" | "info";
  children: React.ReactNode;
}

export default function Alert({ kind, children }: AlertProps) {
  const styles: Record<string, string> = {
    success: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-800 border-red-200",
    info: "bg-blue-50 text-blue-800 border-blue-200",
  };
  return (
    <div className={`px-4 py-3 rounded-md border text-sm mb-4 ${styles[kind]}`}>
      {children}
    </div>
  );
}
