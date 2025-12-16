
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the dashboard page
    router.push("/admin/dashboard");
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <p className="text-gray-500 text-lg">Loading...</p>
    </div>
  );
}
