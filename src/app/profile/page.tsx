
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image'; // Import next/image
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User, Idea } from '@/lib/types';
import { mockIdeas, mockUsers } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import {
  Lightbulb,
  Home,
  UserCircle2,
  MessageSquare,
  CalendarDays,
  Settings,
  Edit2,
  Share2,
  Info,
  GraduationCap,
  BarChart3,
  Linkedin,
  Github,
  Twitter,
  Globe,
  Rocket,
  Users,
  ShieldCheck,
  Briefcase,
  ListChecks
} from 'lucide-react';

// Particle component for background effect
const Particle = ({ delay, duration, size, top, left, colorClass }: { delay: number, duration: number, size: number, top: string, left: string, colorClass: string }) => (
  <div
    className={cn(
      "absolute rounded-full animate-profile-float",
      colorClass
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      opacity: 0.1,
    }}
  />
);

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [hasMounted, setHasMounted] = useState(false);
  const [particlesData, setParticlesData] = useState<Array<{ id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string }>>([]);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 10 }).map((_, i) => ({
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 20 + 10,
      size: Math.random() * 200 + 100,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-primary/10', 'bg-accent/10', 'bg-accent-pink/10'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);

    // Add profile-page class to body for light theme
    document.body.classList.add('profile-page');
    // Cleanup function to remove the class when component unmounts
    return () => {
      document.body.classList.remove('profile-page');
    };
  }, []);

  const userIdeas = useMemo(() => {
    if (currentUser?.role === 'student') {
      return mockIdeas.filter(idea => idea.studentId === currentUser.id).slice(0, 2);
    }
    return [];
  }, [currentUser]);

  const getRoleBadgeClass = (role: User['role']) => {
    switch (role) {
      case 'student': return 'badge-student-profile';
      case 'mentor': return 'badge-mentor-profile';
      case 'admin': return 'badge-admin-profile';
      default: return '';
    }
  };

  const getIdeaStatusClass = (status: Idea['status']) => {
    switch (status) {
        case 'Pending Review': return 'status-pending-profile';
        case 'Under Review': return 'status-pending-profile';
        case 'FeedbackProvided': return 'status-reviewed-profile';
        case 'Approved': return 'status-approved-profile';
        case 'Rejected': return 'status-rejected-profile';
        default: return 'text-gray-500 bg-gray-100';
    }
  };
   const getIdeaStatusIcon = (status: Idea['status']) => {
    switch (status) {
        case 'Pending Review': return <Info className="w-4 h-4 mr-1.5 text-yellow-500" />;
        case 'Under Review': return <Info className="w-4 h-4 mr-1.5 text-yellow-500" />;
        case 'FeedbackProvided': return <MessageSquare className="w-4 h-4 mr-1.5 text-blue-500" />;
        case 'Approved': return <ShieldCheck className="w-4 h-4 mr-1.5 text-green-500" />;
        case 'Rejected': return <ShieldCheck className="w-4 h-4 mr-1.5 text-red-500" />;
        default: return <Info className="w-4 h-4 mr-1.5" />;
    }
  };


  if (!currentUser && !hasMounted) {
    return <div className="flex justify-center items-center min-h-screen bg-profile-page">Loading profile...</div>;
  }
  if (!currentUser && hasMounted) {
    return <div className="flex justify-center items-center min-h-screen bg-profile-page">Please log in to view your profile.</div>;
  }


  const navItems = [
    { href: currentUser?.role === 'student' ? '/student/dashboard' : currentUser?.role === 'mentor' ? '/mentor/dashboard' : '/admin/user-management', label: 'Dashboard', icon: Home },
    { href: '/profile', label: 'Profile', icon: UserCircle2 },
    { href: '#', label: 'Ideas', icon: Lightbulb, roles: ['student'] },
    { href: '#', label: 'Assigned', icon: ListChecks, roles: ['mentor'] },
    { href: '#', label: 'Users', icon: Users, roles: ['admin'] },
    { href: '#', label: 'Messages', icon: MessageSquare },
    { href: '#', label: 'Schedule', icon: CalendarDays, roles: ['mentor', 'student'] },
    { href: '#', label: 'Settings', icon: Settings },
  ].filter(item => !item.roles || item.roles.includes(currentUser!.role));


  return (
    <div className="bg-profile-page text-slate-800 min-h-screen">
      {hasMounted && (
        <div className="fixed top-0 left-0 w-full h-full z-[-1] overflow-hidden pointer-events-none">
          {particlesData.map(p => <Particle key={p.id} {...p} />)}
        </div>
      )}
      <div className="dashboard-profile-grid">
        {/* Sidebar */}
        <aside className="sidebar-profile">
          <div className="logo-profile">
            <div className="logo-icon-profile">
              <Lightbulb className="w-5 h-5 text-white" />
            </div>
            <div className="logo-text-profile">Nexus Incubate</div>
          </div>
          <ul className="nav-menu-profile">
            {navItems.map(item => (
              <li key={`${item.href}-${item.label}`} className="nav-item-profile">
                <Link href={item.href} className={cn(
                  "nav-link-profile",
                  item.href === '/profile' && "active-profile"
                )}>
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main Content */}
        <main className="main-content-profile">
          <div className="header-profile">
            <h1 className="page-title-profile">My Profile</h1>
            <div className="user-actions-profile">
              <button className="btn-profile btn-outline-profile">
                <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
              </button>
              <button className="btn-profile btn-primary-profile">
                <Share2 className="w-4 h-4 mr-2" /> Share
              </button>
            </div>
          </div>

          <div className="profile-card-shared">
            <div className="profile-header-shared">
              <div className="profile-avatar-shared">
                 <Image
                    src="https://placehold.co/96x96.png" 
                    alt={currentUser?.name || "User Avatar"}
                    width={96}
                    height={96}
                    className="avatar-img"
                    data-ai-hint="profile avatar"
                  />
                <span className={cn("role-badge-profile", getRoleBadgeClass(currentUser!.role))}>
                  {currentUser!.role}
                </span>
              </div>
              <div className="profile-info-shared">
                <h2>{currentUser!.name}</h2>
                <p className="text-slate-500">
                  {currentUser!.role === 'student' ? 'Aspiring Innovator' : currentUser!.role === 'mentor' ? 'Industry Expert' : 'System Administrator'}
                </p>
                <p className="text-slate-500">Nexus Incubate Platform</p>
                <div className="social-links-profile">
                  <a href="#" className="social-link-profile"><Linkedin className="w-4 h-4" /></a>
                  <a href="#" className="social-link-profile"><Github className="w-4 h-4" /></a>
                  <a href="#" className="social-link-profile"><Twitter className="w-4 h-4" /></a>
                  <a href="#" className="social-link-profile"><Globe className="w-4 h-4" /></a>
                </div>
              </div>
            </div>

            <div className="profile-details-shared">
              <div className="detail-card-shared">
                <h3><Info className="w-5 h-5 mr-2 text-primary" /> Basic Information</h3>
                <div className="detail-item-shared">
                  <div className="detail-label-shared">Email</div>
                  <div className="detail-value-shared">{currentUser!.email}</div>
                </div>
                <div className="detail-item-shared">
                  <div className="detail-label-shared">Phone</div>
                  <div className="detail-value-shared">(123) 456-7890 (Placeholder)</div>
                </div>
                <div className="detail-item-shared">
                  <div className="detail-label-shared">Joined</div>
                  <div className="detail-value-shared">Feb 20, 2024 (Placeholder)</div>
                </div>
              </div>

              <div className="detail-card-shared">
                <h3><GraduationCap className="w-5 h-5 mr-2 text-primary" /> Academic/Professional Info</h3>
                <div className="detail-item-shared">
                  <div className="detail-label-shared">{currentUser!.role === 'student' ? 'Major' : 'Specialization'}</div>
                  <div className="detail-value-shared">{currentUser!.role === 'student' ? 'Computer Science (Placeholder)' : 'AI & Business Strategy (Placeholder)'}</div>
                </div>
                 <div className="detail-item-shared">
                  <div className="detail-label-shared">{currentUser!.role === 'student' ? 'Expected Graduation' : 'Years of Experience'}</div>
                  <div className="detail-value-shared">{currentUser!.role === 'student' ? 'May 2026 (Placeholder)' : '10+ Years (Placeholder)'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Role Specific Sections */}
          {currentUser!.role === 'student' && (
            <div className="mt-8">
              <h2 className="page-title-profile text-2xl mb-6">My Startup Ideas</h2>
              {userIdeas.length > 0 ? (
                <div className="ideas-grid-profile">
                  {userIdeas.map(idea => (
                    <div key={idea.id} className="idea-card-profile">
                      <h3 className="idea-title-profile"><Lightbulb className="w-5 h-5 mr-2 text-primary" /> {idea.title}</h3>
                      <p className="text-sm text-slate-600 line-clamp-2">{idea.description}</p>
                      <span className={cn("idea-status-profile", getIdeaStatusClass(idea.status))}>
                        {getIdeaStatusIcon(idea.status)} {idea.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600">No ideas submitted yet.</p>
              )}
            </div>
          )}

          {currentUser!.role === 'mentor' && (
            <div className="mt-8">
              <h2 className="page-title-profile text-2xl mb-6">Mentoring Focus</h2>
              <div className="detail-card-shared">
                 <h3><Briefcase className="w-5 h-5 mr-2 text-primary" /> Areas of Expertise</h3>
                 <div className="detail-item-shared">
                    <div className="detail-value-shared">AI/ML, Product Development, Startup Funding (Placeholder)</div>
                 </div>
                 <h3 className="mt-4"><Users className="w-5 h-5 mr-2 text-primary" /> Assigned Mentees</h3>
                 <p className="text-slate-600">(Mentees list placeholder)</p>
              </div>
            </div>
          )}

          {currentUser!.role === 'admin' && (
            <div className="mt-8">
              <h2 className="page-title-profile text-2xl mb-6">Admin Overview</h2>
              <div className="stats-grid-profile">
                <div className="stat-card-profile">
                    <div className="stat-value-profile">{mockUsers.length}</div>
                    <div className="stat-label-profile">Total Users</div>
                </div>
                <div className="stat-card-profile">
                    <div className="stat-value-profile">{mockIdeas.length}</div>
                    <div className="stat-label-profile">Total Ideas</div>
                </div>
                <div className="stat-card-profile">
                    <div className="stat-value-profile">{mockUsers.filter(u => u.role === 'mentor').length}</div>
                    <div className="stat-label-profile">Mentors</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;

