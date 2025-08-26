import { User } from "@shared/schema";
import { Flame, Target } from "lucide-react";

interface WelcomeHeaderProps {
  user: User;
}

export default function WelcomeHeader({ user }: WelcomeHeaderProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const quotes = [
    "The journey of a thousand miles begins with one step. - Lao Tzu",
    "Your only limit is your mind.",
    "Push yourself, because no one else is going to do it for you.",
    "Great things never come from comfort zones.",
    "Dream it. Wish it. Do it.",
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

  return (
    <div className="mb-8 animate-fade-in">
      <div className="bg-gradient-to-r from-primary-500 to-purple-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <h2 className="text-2xl font-light mb-2">
            {getGreeting()}, <span className="font-semibold" data-testid="text-user-name">{user.name}</span>
          </h2>
          <p className="text-primary-100 mb-4" data-testid="text-daily-quote">"{randomQuote}"</p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Flame className="h-5 w-5 text-orange-300" />
              <span className="text-sm" data-testid="text-user-streak">{user.streak} day streak</span>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-success-300" />
              <span className="text-sm" data-testid="text-goals-completed">{user.goalsCompletedThisMonth} goals completed this month</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
