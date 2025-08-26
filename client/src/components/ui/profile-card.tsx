
import React from 'react';
import { Card } from './card';
import { Badge } from './badge';
import { Button } from './button';
import { Avatar, AvatarImage, AvatarFallback } from './avatar';
import { MessageCircle, Mail, Github, Linkedin, Globe, MapPin } from 'lucide-react';

interface ProfileCardProps {
  name: string;
  role: string;
  bio?: string;
  avatar?: string;
  username: string;
  status?: 'online' | 'offline' | 'away';
  location?: string;
  website?: string;
  github?: string;
  linkedin?: string;
  email?: string;
  className?: string;
}

export function ProfileCard({
  name,
  role,
  bio,
  avatar,
  username,
  status = 'online',
  location,
  website,
  github,
  linkedin,
  email,
  className = ""
}: ProfileCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-green-500';
    }
  };

  return (
    <Card className={`max-w-sm mx-auto overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 border-slate-700 ${className}`}>
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-50" />
      
      {/* Main content */}
      <div className="relative p-6 space-y-4">
        {/* Avatar and name section */}
        <div className="text-center space-y-3">
          <div className="relative mx-auto w-24 h-24">
            <Avatar className="w-24 h-24 border-2 border-blue-400/50">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback className="bg-slate-800 text-white text-xl">
                {name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className={`absolute bottom-1 right-1 w-4 h-4 ${getStatusColor()} rounded-full border-2 border-slate-900`} />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white">{name}</h3>
            <p className="text-blue-300 font-medium">{role}</p>
            {bio && <p className="text-slate-300 text-sm">{bio}</p>}
          </div>
        </div>

        {/* Status and location */}
        <div className="flex items-center justify-center space-x-4">
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-slate-800/50 text-slate-300 border-slate-600">
              @{username}
            </Badge>
            <Badge 
              variant="outline" 
              className={`border-current ${status === 'online' ? 'text-green-400' : status === 'away' ? 'text-yellow-400' : 'text-gray-400'}`}
            >
              {status}
            </Badge>
          </div>
        </div>

        {location && (
          <div className="flex items-center justify-center space-x-1 text-slate-400">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{location}</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex space-x-2">
          <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
            <MessageCircle className="w-4 h-4 mr-2" />
            Message
          </Button>
          <Button variant="outline" className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800">
            <Mail className="w-4 h-4 mr-2" />
            Contact
          </Button>
        </div>

        {/* Social links */}
        <div className="flex justify-center space-x-3 pt-2">
          {github && (
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
              <Github className="w-4 h-4" />
            </Button>
          )}
          {linkedin && (
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
              <Linkedin className="w-4 h-4" />
            </Button>
          )}
          {website && (
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
              <Globe className="w-4 h-4" />
            </Button>
          )}
          {email && (
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
              <Mail className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
