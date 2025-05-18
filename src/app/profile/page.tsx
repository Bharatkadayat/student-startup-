
"use client";

import React, { useState, useEffect, ChangeEvent, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User } from '@/lib/types';
import { mockIdeas, mockUsers } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import {
  Rocket,
  ArrowLeft,
  Camera,
  Edit2,
  Save,
  X,
  Lightbulb,
  Users as UsersIcon,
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
  Mail, // Added Mail for potential future use
  KeyRound, // Added KeyRound for potential future use
  BriefcaseBusiness, // Added for mentor role
  Building, // Added for admin role
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

interface FormData {
  name: string;
  roleSpecificTitle: string;
  bio: string;
  university: string; // For students, can be company for mentors/admins
  major: string; // For students, can be department/specialty for others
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
    // Add .profile-page-active-theme class to body when component mounts
    document.body.classList.add('profile-page-active-theme');
    // Remove .profile-page-active-theme class from body when component unmounts
    return () => {
      document.body.classList.remove('profile-page-active-theme');
    };
  }, []);

  const getInitialFormData = (user: User | null): FormData => {
    if (!user) {
      return {
        name: 'User Name',
        roleSpecificTitle: 'Nexus Member',
        bio: 'Exploring new horizons with Nexus Launchpad.',
        university: 'Nexus University',
        major: 'Innovation Studies',
        skills: 'Creativity, Teamwork',
        interests: 'Startups, Technology',
      };
    }

    const baseData = {
      name: user.name || 'User Name',
      bio: '',
      university: '',
      major: '',
      skills: '',
      interests: '',
      roleSpecificTitle: '',
    };

    switch (user.role) {
      case 'student':
        baseData.roleSpecificTitle = 'Aspiring Innovator @ Nexus';
        baseData.bio = 'Passionate about building the next big thing. Exploring ideas in EdTech and AI.';
        baseData.university = 'Stanford University (Placeholder)';
        baseData.major = 'Computer Science (Placeholder)';
        baseData.skills = 'AI/ML, Product Design, Python';
        baseData.interests = 'EdTech, AI Applications, Sustainable Tech';
        break;
      case 'mentor':
        baseData.roleSpecificTitle = 'Industry Mentor @ Nexus';
        baseData.bio = 'Experienced professional guiding the next generation of entrepreneurs.';
        baseData.university = 'Nexus Incubate HQ (Mentorship Division)';
        baseData.major = 'Business Strategy & Development';
        baseData.skills = 'Business Strategy, Funding, Product Market Fit, Leadership';
        baseData.interests = 'AI, SaaS, FinTech, EdTech';
        break;
      case 'admin':
        baseData.roleSpecificTitle = 'System Administrator @ Nexus';
        baseData.bio = 'Overseeing the Nexus Launchpad platform and ensuring smooth operations.';
        baseData.university = 'Nexus Launchpad HQ (Operations)';
        baseData.major = 'Platform Management';
        baseData.skills = 'System Administration, User Support, Technical Operations';
        baseData.interests = 'Platform Stability, User Experience, Scalability';
        break;
      default:
        baseData.roleSpecificTitle = 'Nexus Member';
        baseData.bio = 'Exploring new horizons with Nexus Launchpad.';
        baseData.university = 'Nexus University';
        baseData.major = 'Innovation Studies';
    }
    return baseData;
  };

  useEffect(() => {
    if (currentUser) {
      setFormData(getInitialFormData(currentUser));
      const initials = (currentUser.name || 'P').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'P';
      setAvatarPreview(`https://placehold.co/128x128.png?text=${initials}`);
    }
  }, [currentUser]);

  const studentIdeas = useMemo(() => (currentUser?.role === 'student'
    ? mockIdeas.filter((idea) => idea.studentId === currentUser.id).slice(0, 3)
    : []), [currentUser, mockIdeas]); // Added mockIdeas to dependency array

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
    if (isEditMode) { // If canceling edit mode, revert changes
      setFormData(getInitialFormData(currentUser));
      if (currentUser) {
        const initials = (currentUser.name || 'P').split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'P';
        setAvatarPreview(`https://placehold.co/128x128.png?text=${initials}`);
      }
    }
    setIsEditMode(!isEditMode);
  };

  const handleSaveChanges = () => {
    if (currentUser) {
        // Update mock user data (for demo purposes)
        const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            mockUsers[userIndex].name = formData.name;
            // Other fields are not directly on the User object in mock data,
            // so they'd need to be stored elsewhere or User type expanded in a real app.
        }
         // Simulate updating currentUser in AuthContext (if such a function existed)
        // If useAuth().updateUser existed: useAuth().updateUser({...currentUser, name: formData.name });
    }
    setIsEditMode(false);
    toast({ title: "Profile Saved!", description: "Your changes have been (mock) saved." });
  };

  const getDashboardLink = () => {
    if (!currentUser) return "/"; // Should not happen if AuthGuard is effective
    switch (currentUser.role) {
      case 'student': return '/student/dashboard';
      case 'mentor': return '/mentor/dashboard';
      case 'admin': return '/admin/user-management';
      default: return '/';
    }
  };

  const navItems = useMemo(() => [
    { href: getDashboardLink(), label: 'Dashboard', icon: Home, roles: ['student', 'mentor', 'admin'] },
    { href: '/profile', label: 'Profile', icon: UserCircle2, roles: ['student', 'mentor', 'admin'] },
    { href: '#', label: 'My Ideas', icon: Lightbulb, roles: ['student'] },
    { href: '#', label: 'Assigned Ideas', icon: ListChecks, roles: ['mentor'] },
    { href: '#', label: 'Manage Users', icon: UsersIcon, roles: ['admin'] },
    { href: '#', label: 'Messages', icon: MessageSquare, roles: ['student', 'mentor', 'admin'] },
    { href: '#', label: 'Schedule', icon: CalendarDays, roles: ['mentor', 'student'] }, // Example
    { href: '#', label: 'Settings', icon: Settings, roles: ['student', 'mentor', 'admin'] },
  ].filter(item => !item.roles || (currentUser && item.roles.includes(currentUser.role))), [currentUser, getDashboardLink]);


  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-profile-page">
        <Rocket className="h-12 w-12 animate-ping text-primary" />
      </div>
    );
  }

  const getRoleBadgeClass = (role: User['role'] | undefined) => {
    if (!role) return 'bg-gray-500/20 text-gray-300';
    switch (role) {
      case 'student': return 'badge-student-profile-page';
      case 'mentor': return 'badge-mentor-profile-page';
      case 'admin': return 'badge-admin-profile-page';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getRoleIcon = (role: User['role'] | undefined) => {
    if (!role) return <UsersIcon className="mr-2 h-4 w-4" />;
    switch (role) {
      case 'student': return <GraduationCapIcon className="mr-2 h-4 w-4" />;
      case 'mentor': return <BriefcaseBusiness className="mr-2 h-4 w-4" />;
      case 'admin': return <Building className="mr-2 h-4 w-4" />;
      default: return <UsersIcon className="mr-2 h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col"> {/* Main container for profile page */}
      {/* Custom Header for Profile Page */}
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

      {/* Profile Content Area */}
      <main className="profile-container-page"> {/* Applies max-width and padding */}
        <div className="profile-card-page"> {/* The main glass card */}
          {/* Profile Header */}
          <div className={cn("profile-header-profile-page", isEditMode && "items-start sm:items-center")}>
            <div className="profile-avatar-container-profile" onClick={() => isEditMode && fileInputRef.current?.click()}>
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt={formData.name || "User"}
                  width={120}
                  height={120}
                  className="profile-avatar-page"
                  data-ai-hint="profile avatar"
                />
              ) : (
                <div className="profile-avatar-page bg-muted flex items-center justify-center">
                  <UserCircle2 className="w-16 h-16 text-gray-400" />
                </div>
              )}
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
                  className="profile-name-input-profile"
                  placeholder="Full Name"
                />
              ) : (
                <h1 className="profile-name-page">{formData.name}</h1>
              )}
              <div className={cn("role-badge-profile-page mt-1 inline-flex items-center", getRoleBadgeClass(currentUser?.role))}>
                {getRoleIcon(currentUser?.role)}
                {currentUser?.role.charAt(0).toUpperCase() + currentUser?.role.slice(1)}
              </div>
               {isEditMode ? (
                 <Input
                  name="roleSpecificTitle"
                  value={formData.roleSpecificTitle}
                  onChange={handleInputChange}
                  className="form-input-profile mt-2 mb-3"
                  placeholder="Your title or specialty"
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

          {/* Profile Form Details */}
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
              <Label htmlFor="university" className="form-label-profile">
                {currentUser.role === 'student' ? 'University' : 'Company / Organization'}
              </Label>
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
              <Label htmlFor="major" className="form-label-profile">
                {currentUser.role === 'student' ? 'Major' : 'Department / Specialty'}
              </Label>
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
                placeholder="e.g., AI/ML, Product Design, Python (comma-separated)"
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
              />
            </div>

            <div className="form-group-profile">
              <Label htmlFor="interests" className="form-label-profile">
                {currentUser.role === 'mentor' ? 'Industry Expertise' : 'Startup Interests'}
              </Label>
              <Textarea
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                placeholder={currentUser.role === 'mentor' ? "e.g., SaaS, FinTech, EdTech" : "e.g., EdTech, AI Applications, Sustainable Tech (comma-separated)"}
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
        </div>

        {/* Student Specific Section */}
        {currentUser.role === 'student' && studentIdeas.length > 0 && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-6 text-light flex items-center">
                <Lightbulb className="w-6 h-6 mr-3 text-primary"/> My Submitted Ideas
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {studentIdeas.map(idea => (
                <div key={idea.id} className="bg-slate-800/60 p-5 rounded-xl shadow-lg hover:shadow-primary/30 transition-shadow">
                  <h3 className="font-semibold text-lg mb-1 flex items-center text-slate-100">
                    <Lightbulb className="w-5 h-5 mr-2 text-primary" /> {idea.title}
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-2 h-10">{idea.description}</p>
                  <span className={cn(
                    "inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full",
                    idea.status === 'Pending Review' || idea.status === 'Under Review' ? 'bg-yellow-500/20 text-yellow-300' :
                    idea.status === 'FeedbackProvided' ? 'bg-blue-500/20 text-blue-300' :
                    idea.status === 'Approved' ? 'bg-green-500/20 text-green-300' :
                    'bg-red-500/20 text-red-300'
                  )}>
                    {idea.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mentor Specific Section */}
        {currentUser.role === 'mentor' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-light flex items-center">
                <Briefcase className="w-6 h-6 mr-3 text-primary"/> Mentoring Focus
            </h2>
             <div className="detail-item-profile">
                <Label className="form-label-profile">Areas of Expertise</Label>
                <div className="detail-value-profile text-slate-300">{formData.skills || "Not specified"}</div>
              </div>
              <div className="detail-item-profile mt-3">
                <Label className="form-label-profile">Industry Experience</Label>
                <div className="detail-value-profile text-slate-300">{formData.interests || "Not specified"}</div>
              </div>
              <p className="text-slate-400 mt-4">Details about assigned mentees or ideas would appear here.</p>
          </div>
        )}

        {/* Admin Specific Section */}
        {currentUser.role === 'admin' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-light flex items-center">
                <Shield className="w-6 h-6 mr-3 text-primary"/> Admin Dashboard Quick Links
            </h2>
            <div className="space-y-2">
                <Link href="/admin/user-management">
                    <Button variant="outline" className="w-full justify-start btn-profile-page-secondary">
                        <UsersIcon className="mr-2 h-4 w-4" /> Manage Users
                    </Button>
                </Link>
                <p className="text-slate-400 mt-4">Additional admin statistics or system health indicators would appear here.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
