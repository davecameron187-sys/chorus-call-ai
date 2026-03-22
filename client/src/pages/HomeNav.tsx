import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export function HomeNav() {
  const [, navigate] = useLocation();

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button
        onClick={() => navigate("/dashboard")}
        className="bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2"
      >
        <Zap className="w-4 h-4" />
        Go to Dashboard
      </Button>
    </div>
  );
}
