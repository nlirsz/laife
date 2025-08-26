import { JournalEntry } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Heart, Share, MoreHorizontal } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface JournalEntryProps {
  entry: JournalEntry;
}

export default function JournalEntryComponent({ entry }: JournalEntryProps) {
  const formatDate = (date: Date) => {
    const entryDate = new Date(date);
    if (isToday(entryDate)) return "Today";
    if (isYesterday(entryDate)) return "Yesterday";
    return format(entryDate, "MMMM d, yyyy");
  };

  const formatTime = (date: Date) => {
    return format(new Date(date), "h:mm a");
  };

  const getMoodEmoji = (mood: string) => {
    switch (mood) {
      case "happy":
        return "😊";
      case "calm":
        return "😌";
      case "sad":
        return "😔";
      case "frustrated":
        return "😤";
      case "thoughtful":
        return "🤔";
      case "tired":
        return "😴";
      default:
        return null;
    }
  };

  const getMoodLabel = (mood: string) => {
    return mood.charAt(0).toUpperCase() + mood.slice(1);
  };

  return (
    <Card className="hover:shadow-md transition-all duration-200" data-testid={`journal-entry-${entry.id}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Calendar className="h-4 w-4 text-slate-400" />
            <div>
              <span className="font-medium text-slate-800" data-testid={`text-entry-date-${entry.id}`}>
                {formatDate(entry.createdAt)}
              </span>
              <span className="text-sm text-slate-500 ml-2" data-testid={`text-entry-time-${entry.id}`}>
                {formatTime(entry.createdAt)}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {entry.mood && (
              <Badge variant="outline" className="flex items-center space-x-1">
                <span>{getMoodEmoji(entry.mood)}</span>
                <span className="text-xs">{getMoodLabel(entry.mood)}</span>
              </Badge>
            )}
            {entry.isPrivate && (
              <Badge variant="secondary" className="text-xs">
                Private
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" data-testid={`button-entry-menu-${entry.id}`}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem data-testid={`button-edit-entry-${entry.id}`}>
                  Edit Entry
                </DropdownMenuItem>
                <DropdownMenuItem data-testid={`button-share-entry-${entry.id}`}>
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600" data-testid={`button-delete-entry-${entry.id}`}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="prose prose-sm max-w-none">
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap" data-testid={`text-entry-content-${entry.id}`}>
            {entry.content}
          </p>
        </div>

        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
            {entry.tags.map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <Heart className="h-3 w-3" />
            <span>Personal reflection</span>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-slate-500 hover:text-primary-600"
            data-testid={`button-favorite-entry-${entry.id}`}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
