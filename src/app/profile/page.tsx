
"use client";

import React, { useState, useEffect, ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User } from '@/lib/types';
import { mockIdeas, mockUsers } from '@/lib/mock-data'; // Added mockUsers import
import { cn } from '@/lib/utils';
import {
  Rocket,
  ArrowLeft,
  Camera,
  Edit2,
  Save,
  X,
  Lightbulb,
  Users as UsersIcon, // Renamed to avoid conflict
  Shield,
  Info,
  GraduationCap as GraduationCapIcon,
  Briefcase,
  ListChecks,
  Settings,
  MessageSquare,
  CalendarDays,
  Home,
  UserCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface FormData {
  name: string;
  roleSpecificTitle: string;
  bio: string;
  university: string;
  major: string;
  skills: string;
  interests: string;
}

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    roleSpecificTitle: '',
    bio: '',
    university: '',
    major: '',
    skills: '',
    interests: '',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // Add .profile-page class to body when component mounts
    document.body.classList.add('profile-page-active-theme');
    // Remove .profile-page class from body when component unmounts
    return () => {
      document.body.classList.remove('profile-page-active-theme');
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      const initialName = currentUser.name || 'User Name';
      setFormData({
        name: initialName,
        roleSpecificTitle:
          currentUser.role === 'student' ? 'Aspiring Innovator @ Nexus' :
          currentUser.role === 'mentor' ? 'Industry Mentor @ Nexus' :
          'System Administrator @ Nexus',
        bio: currentUser.role === 'student'
          ? 'Passionate about building the next big thing. Exploring ideas in EdTech and AI.'
          : currentUser.role === 'mentor'
          ? 'Experienced professional guiding the next generation of entrepreneurs.'
          : 'Overseeing the Nexus Launchpad platform.',
        university: currentUser.role === 'student' ? 'Stanford University (Placeholder)' : 'Nexus Incubate HQ',
        major: currentUser.role === 'student' ? 'Computer Science (Placeholder)' : 'Mentorship Program',
        skills: currentUser.role === 'student' ? 'AI/ML, Product Design, Python' : currentUser.role === 'mentor' ? 'Business Strategy, Funding, Product Market Fit' : 'System Admin, User Support',
        interests: currentUser.role === 'student' ? 'EdTech, AI Applications, Sustainable Tech' : currentUser.role === 'mentor' ? 'AI, SaaS, FinTech' : 'Platform Stability, User Experience',
      });
      // Updated to use a more generic placeholder that doesn't rely on the name being immediately available for initials
      setAvatarPreview(`https://placehold.co/128x128.png?text=${initialName.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'P'}`);
    }
  }, [currentUser]);

  const studentIdeas = currentUser
    ? mockIdeas.filter((idea) => idea.studentId === currentUser.id).slice(0, 3) // Display up to 3 ideas
    : [];

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      toast({ title: "Avatar Preview Updated", description: "Save changes to apply the new avatar." });
    }
  };

  const toggleEditMode = () => {
    if (isEditMode && currentUser) { // If canceling edit mode, revert changes
      setFormData({
        name: currentUser.name || '',
        roleSpecificTitle:
          currentUser.role === 'student' ? 'Aspiring Innovator @ Nexus' :
          currentUser.role === 'mentor' ? 'Industry Mentor @ Nexus' :
          'System Administrator @ Nexus',
        bio: currentUser.role === 'student'
          ? 'Passionate about building the next big thing. Exploring ideas in EdTech and AI.'
          : currentUser.role === 'mentor'
          ? 'Experienced professional guiding the next generation of entrepreneurs.'
          : 'Overseeing the Nexus Launchpad platform.',
        university: currentUser.role === 'student' ? 'Stanford University (Placeholder)' : 'Nexus Incubate HQ',
        major: currentUser.role === 'student' ? 'Computer Science (Placeholder)' : 'Mentorship Program',
        skills: currentUser.role === 'student' ? 'AI/ML, Product Design, Python' : currentUser.role === 'mentor' ? 'Business Strategy, Funding, Product Market Fit' : 'System Admin, User Support',
        interests: currentUser.role === 'student' ? 'EdTech, AI Applications, Sustainable Tech' : currentUser.role === 'mentor' ? 'AI, SaaS, FinTech' : 'Platform Stability, User Experience',
      });
      setAvatarPreview(`https://placehold.co/128x128.png?text=${currentUser.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'P'}`);
    }
    setIsEditMode(!isEditMode);
  };

  const handleSaveChanges = () => {
    if (currentUser) {
        // Update mock user data (for demo purposes)
        const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            mockUsers[userIndex].name = formData.name;
            // In a real app, you would also update other fields like bio, skills, etc.
            // For now, we just update the name in the AuthContext's currentUser if it matches
            if (currentUser.name !== formData.name) {
                // This part is tricky as AuthContext might not have a direct update method
                // For mock purposes, this would be where you'd call a setUser or updateUser method
                // from useAuth() if it existed. Since it doesn't, this change is only local to mockUsers.
            }
        }
    }
    setIsEditMode(false);
    toast({ title: "Profile Saved!", description: "Your changes have been (mock) saved." });
  };

  const getDashboardLink = () => {
    if (!currentUser) return "/";
    switch (currentUser.role) {
      case 'student': return '/student/dashboard';
      case 'mentor': return '/mentor/dashboard';
      case 'admin': return '/admin/user-management';
      default: return '/';
    }
  };
  
  const navItems = [
    { href: getDashboardLink(), label: 'Dashboard', icon: Home },
    { href: '/profile', label: 'Profile', icon: UserCircle2 },
    // Role-specific placeholders (shown if no specific logic hides them)
    { href: '#', label: 'Ideas', icon: Lightbulb, roles: ['student'] },
    { href: '#', label: 'Assigned Ideas', icon: ListChecks, roles: ['mentor'] },
    { href: '#', label: 'Manage Users', icon: UsersIcon, roles: ['admin'] },
    { href: '#', label: 'Messages', icon: MessageSquare, roles: ['student', 'mentor', 'admin'] },
    { href: '#', label: 'Schedule', icon: CalendarDays, roles: ['mentor', 'student'] },
    { href: '#', label: 'Settings', icon: Settings, roles: ['student', 'mentor', 'admin'] },
  ].filter(item => !item.roles || (currentUser && item.roles.includes(currentUser.role)));


  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-profile-page"> {/* Ensure light bg for loader */}
        <Rocket className="h-12 w-12 animate-ping text-primary" />
      </div>
    );
  }

  const getRoleBadgeClass = (role: User['role']) => {
    switch (role) {
      case 'student': return 'badge-student-profile-page';
      case 'mentor': return 'badge-mentor-profile-page';
      case 'admin': return 'badge-admin-profile-page';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Profile Page Specific Header */}
      <header className="header-profile-page">
        <Link href="/" className="logo-profile-page">
          <div className="logo-icon-profile-page">
            <Rocket />
          </div>
          <span className="logo-text-profile-page">Nexus</span>
        </Link>
        <Button asChild variant="ghost" className="btn-profile-page-secondary">
          <Link href={getDashboardLink()}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      </header>

      {/* Main Content Wrapper for Profile Page */}
      <main className="profile-container-page">
        <div className="profile-card-page"> {/* This is the main glass card */}
          {/* Profile Header Section */}
          <div className={cn("profile-header-profile-page", isEditMode && "items-start sm:items-center")}>
            <div className="profile-avatar-container-profile" onClick={() => isEditMode && fileInputRef.current?.click()}>
              <Image
                src={avatarPreview || `https://placehold.co/128x128.png?text=${formData.name?.charAt(0).toUpperCase() || 'P'}`}
                alt={formData.name || "User"}
                width={120}
                height={120}
                className="profile-avatar-page"
                data-ai-hint="profile avatar"
              />
              {isEditMode && (
                <div className="avatar-edit-profile">
                  <Camera className="h-5 w-5" />
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                className="hidden"
              />
            </div>
            <div className="profile-info-profile-page">
              {isEditMode ? (
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="profile-name-input-profile" // This class applies specific styling for edit mode
                  placeholder="Full Name"
                />
              ) : (
                <h1 className="profile-name-page">{formData.name}</h1>
              )}
              <div className={cn("role-badge-profile-page mt-1", getRoleBadgeClass(currentUser.role))}>
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
              </div>
               {isEditMode ? (
                 <Input
                  name="roleSpecificTitle"
                  value={formData.roleSpecificTitle}
                  onChange={handleInputChange}
                  className="form-input-profile mt-2 mb-3" // standard input style for edit
                  placeholder="Your title or specialty (e.g., Founder, Industry Expert)"
                />
              ) : (
                 <p className="profile-role-page mt-1 mb-3">{formData.roleSpecificTitle}</p>
              )}
             
              {isEditMode ? (
                <Textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="form-input-profile form-textarea-profile"
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="profile-bio-page">{formData.bio}</p>
              )}
            </div>
          </div>

          {/* Profile Form Section */}
          <div className="profile-form-profile">
            <div className="form-group-profile">
              <Label htmlFor="email" className="form-label-profile">Email</Label>
              <Input
                id="email"
                type="email"
                value={currentUser.email}
                readOnly
                className="form-input-profile bg-slate-700/30 cursor-not-allowed"
              />
            </div>

            <div className="form-group-profile">
              <Label htmlFor="university" className="form-label-profile">University / Company</Label>
              <Input
                id="university"
                name="university"
                type="text"
                value={formData.university}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
                placeholder={currentUser.role === 'student' ? "e.g., Stanford University" : "e.g., Nexus Incubate HQ"}
              />
            </div>

            <div className="form-group-profile">
              <Label htmlFor="major" className="form-label-profile">Major / Department</Label>
              <Input
                id="major"
                name="major"
                type="text"
                value={formData.major}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
                placeholder={currentUser.role === 'student' ? "e.g., Computer Science" : "e.g., Mentorship Program"}
              />
            </div>

             <div className="form-group-profile">
              <Label htmlFor="skills" className="form-label-profile">Skills</Label>
              <Input
                id="skills"
                name="skills"
                type="text"
                value={formData.skills}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                placeholder="e.g., AI/ML, Product Design, Python"
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
              />
            </div>

            <div className="form-group-profile">
              <Label htmlFor="interests" className="form-label-profile">Startup Interests / Expertise</Label>
              <Textarea
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                placeholder="e.g., EdTech, AI Applications, SaaS"
                className={cn("form-input-profile form-textarea-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
              />
            </div>

            <div className="form-actions-profile">
              {isEditMode ? (
                <>
                  <Button onClick={toggleEditMode} variant="outline" className="btn-profile-page-secondary">
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                  <Button onClick={handleSaveChanges} className="btn-profile-page-primary">
                    <Save className="mr-2 h-4 w-4" /> Save Changes
                  </Button>
                </>
              ) : (
                <Button onClick={toggleEditMode} className="btn-profile-page-primary">
                  <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div> {/* End of .profile-card-page */}

        {/* Role Specific Sections */}
        {currentUser.role === 'student' && studentIdeas.length > 0 && (
          <div className="profile-card-page mt-8"> {/* Apply same card styling */}
            <h2 className="text-2xl font-semibold mb-6 text-primary">My Submitted Ideas</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {studentIdeas.map(idea => (
                <div key={idea.id} className="bg-slate-800/30 p-5 rounded-xl shadow-lg hover:shadow-primary/20 transition-shadow">
                  <h3 className="font-semibold text-lg mb-1 flex items-center text-slate-100">
                    <Lightbulb className="w-5 h-5 mr-2 text-primary" /> {idea.title}
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-2">{idea.description}</p>
                  <span className={cn(
                    "inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full",
                    idea.status === 'Pending Review' || idea.status === 'Under Review' ? 'bg-yellow-500/20 text-yellow-300' :
                    idea.status === 'FeedbackProvided' ? 'bg-blue-500/20 text-blue-300' :
                    idea.status === 'Approved' ? 'bg-green-500/20 text-green-300' :
                    'bg-red-500/20 text-red-300' // Rejected
                  )}>
                    {idea.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentUser.role === 'mentor' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary">Mentoring Focus</h2>
             <div className="detail-item-profile">
                <div className="detail-label-profile">Areas of Expertise</div>
                <div className="detail-value-profile text-slate-300">{formData.skills || "Not specified"}</div>
              </div>
              <div className="detail-item-profile">
                <div className="detail-label-profile">Industry Experience</div>
                <div className="detail-value-profile text-slate-300">{formData.interests || "Not specified"}</div>
              </div>
              {/* Placeholder for assigned students or ideas */}
              <p className="text-slate-400 mt-4">Details about assigned mentees or ideas would appear here.</p>
          </div>
        )}

        {currentUser.role === 'admin' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary">Admin Dashboard Quick Links</h2>
            <div className="space-y-2">
                <Link href="/admin/user-management">
                    <Button variant="outline" className="w-full justify-start btn-profile-page-secondary">
                        <UsersIcon className="mr-2 h-4 w-4" /> Manage Users
                    </Button>
                </Link>
                 {/* Add more admin links here if needed */}
                <p className="text-slate-400 mt-4">Additional admin statistics or system health indicators would appear here.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;

    