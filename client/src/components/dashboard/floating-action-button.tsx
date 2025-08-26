import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useLocation } from "wouter";

export default function FloatingActionButton() {
  const [, setLocation] = useLocation();

  return (
    <div className="fixed bottom-20 right-6 z-40">
      <Button 
        onClick={() => setLocation("/goals")}
        className="w-14 h-14 bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse"
        data-testid="button-floating-action"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
