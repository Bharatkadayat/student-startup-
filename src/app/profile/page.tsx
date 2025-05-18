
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
  GraduationCap as GraduationCapIcon,
  BriefcaseBusiness, 
  Building,
  UserCircle2,
  Home,
  MessageSquare,
  CalendarDays,
  Settings,
  ListChecks,
  Linkedin,
  Github,
  Twitter,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

interface FormData {
  name: string;
  roleSpecificTitle: string; // e.g., "Founder, EduTech Solutions" or "Industry Mentor"
  bio: string;
  university: string; // For students, can be company for mentors/admins
  major: string; // For students, can be department/specialty for others
  skills: string;
  interests: string;
  // Placeholder for social links, as they are visual in the HTML
  linkedin: string;
  github: string;
  twitter: string;
  portfolio: string;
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
    linkedin: '#',
    github: '#',
    twitter: '#',
    portfolio: '#',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    document.body.classList.add('profile-page-active-theme');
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
        linkedin: '#', github: '#', twitter: '#', portfolio: '#',
      };
    }

    const baseData: FormData = {
      name: user.name || 'User Name',
      roleSpecificTitle: '',
      bio: '',
      university: '',
      major: '',
      skills: '',
      interests: '',
      linkedin: '#', github: '#', twitter: '#', portfolio: '#',
    };

    // Populate with more specific placeholders based on your HTML
    switch (user.role) {
      case 'student':
        baseData.roleSpecificTitle = 'Founder, EduTech Solutions'; // As per your HTML for Alex Johnson
        baseData.bio = 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.';
        baseData.university = 'Stanford University';
        baseData.major = 'Computer Science';
        baseData.skills = 'AI/ML, Product Design, Python, JavaScript';
        baseData.interests = 'EdTech, AI Applications, Educational Games, Learning Platforms';
        break;
      case 'mentor':
        baseData.roleSpecificTitle = 'Industry Mentor @ Nexus';
        baseData.bio = 'Experienced professional guiding the next generation of entrepreneurs. Specializing in SaaS and product strategy.';
        baseData.university = 'Tech Solutions Inc.'; // Example for company
        baseData.major = 'Product Management'; // Example for department
        baseData.skills = 'Business Strategy, Funding, Product Market Fit, Leadership, SaaS';
        baseData.interests = 'AI, SaaS, FinTech, EdTech, HealthTech';
        break;
      case 'admin':
        baseData.roleSpecificTitle = 'System Administrator @ Nexus';
        baseData.bio = 'Overseeing the Nexus Launchpad platform and ensuring smooth operations for students and mentors.';
        baseData.university = 'Nexus Launchpad HQ';
        baseData.major = 'Platform Operations';
        baseData.skills = 'System Administration, User Support, Technical Operations, Firebase';
        baseData.interests = 'Platform Stability, User Experience, Scalability, Cloud Infrastructure';
        break;
    }
    return baseData;
  };
  
  useEffect(() => {
    if (currentUser) {
      setFormData(getInitialFormData(currentUser));
      // Using a more generic placeholder that doesn't require specific initials for AI hint
      setAvatarPreview(`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80`);
    }
  }, [currentUser]);


  const studentIdeas = useMemo(() => (currentUser?.role === 'student'
    ? mockIdeas.filter((idea) => idea.studentId === currentUser.id).slice(0, 2) // Show 2 ideas as per HTML
    : []), [currentUser]);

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
    if (isEditMode) { 
      setFormData(getInitialFormData(currentUser));
      if (currentUser) {
        setAvatarPreview(`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80`);
      }
    }
    setIsEditMode(!isEditMode);
  };

  const handleSaveChanges = () => {
    if (currentUser) {
        const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            mockUsers[userIndex].name = formData.name;
            // In a real app, you'd update other formData fields to the user object or a separate profile collection
        }
    }
    setIsEditMode(false);
    toast({ title: "Profile Saved!", description: "Your changes have been (mock) saved." });
    
    // Simulate button text change
    const saveButton = document.getElementById('saveBtn');
    if(saveButton) {
      saveButton.innerHTML = '<i class="fas fa-check"></i> Saved!'; // This direct DOM manipulation is not ideal in React, better to manage via state
      setTimeout(() => {
        if(saveButton) saveButton.innerHTML = '<i class="fas fa-save"></i> Save Changes';
      }, 2000);
    }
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

  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen"> {/* Uses global dark bg */}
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
    <div className="flex flex-col min-h-screen"> {/* Ensures light theme is applied to body */}
      {/* Custom Page Header */}
      <header className="header-profile-page">
        <Link href="/" className="logo-profile-page">
          <div className="logo-icon-profile-page">
            <Rocket />
          </div>
          <span className="logo-text-profile-page">Nexus</span>
        </Link>
        <Button asChild variant="outline" className="btn-profile-page-secondary">
          <Link href={getDashboardLink()}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      </header>

      {/* Profile Container */}
      <main className="profile-container-page">
        <div className={cn("profile-card-page", isEditMode && "edit-mode")}>
          {/* Profile Header Section */}
          <div className="profile-header-profile-page">
            <div className="profile-avatar-container-profile" onClick={() => isEditMode && fileInputRef.current?.click()}>
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt={formData.name || "User"}
                  width={120}
                  height={120}
                  className="profile-avatar-page" // Matches your .profile-avatar class
                  data-ai-hint="profile user"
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
                id="avatarUpload"
              />
            </div>
            <div className="profile-info-profile-page">
              <div className="profile-name-page">
                {isEditMode ? (
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="profile-name-input-profile" 
                    placeholder="Full Name"
                  />
                ) : (
                  <span>{formData.name}</span>
                )}
              </div>
              <div className={cn("role-badge-profile-page mt-1 inline-flex items-center", getRoleBadgeClass(currentUser.role))}>
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
              </div>
              {isEditMode ? (
                 <Textarea
                  name="roleSpecificTitle"
                  value={formData.roleSpecificTitle}
                  onChange={handleInputChange}
                  className="form-input-profile form-textarea-profile mt-2 mb-3" // Reusing form-input style
                  placeholder="Your title, e.g., Founder, EduTech Solutions"
                />
              ) : (
                <p className="profile-role-page mt-1">{formData.roleSpecificTitle}</p>
              )}
              {isEditMode ? (
                <Textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="form-input-profile form-textarea-profile mt-2"
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="profile-bio-page mt-2">{formData.bio}</p>
              )}
               <div className="flex gap-3 mt-4">
                  <a href={formData.linkedin} target="_blank" rel="noopener noreferrer" className="social-link-profile"><Linkedin size={20}/></a>
                  <a href={formData.github} target="_blank" rel="noopener noreferrer" className="social-link-profile"><Github size={20}/></a>
                  <a href={formData.twitter} target="_blank" rel="noopener noreferrer" className="social-link-profile"><Twitter size={20}/></a>
                  <a href={formData.portfolio} target="_blank" rel="noopener noreferrer" className="social-link-profile"><Globe size={20}/></a>
              </div>
            </div>
          </div>

          {/* Profile Form Section */}
          <div className="profile-form-profile">
            <div className="form-group-profile">
              <Label htmlFor="email" className="form-label-profile">Email</Label>
              <Input id="email" type="email" value={currentUser.email} readOnly className="form-input-profile bg-slate-100/50 cursor-not-allowed"/>
            </div>

            <div className="form-group-profile">
              <Label htmlFor="university" className="form-label-profile">
                {currentUser.role === 'student' ? 'University' : 'Company / Organization'}
              </Label>
              <Input id="university" name="university" value={formData.university} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile", !isEditMode && "bg-slate-100/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile">
              <Label htmlFor="major" className="form-label-profile">
                {currentUser.role === 'student' ? 'Major' : 'Department / Specialty'}
              </Label>
              <Input id="major" name="major" value={formData.major} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile", !isEditMode && "bg-slate-100/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile">
              <Label htmlFor="skills" className="form-label-profile">Skills</Label>
              <Input id="skills" name="skills" value={formData.skills} onChange={handleInputChange} readOnly={!isEditMode} placeholder="e.g., AI/ML, Product Design (comma-separated)" className={cn("form-input-profile", !isEditMode && "bg-slate-100/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile">
              <Label htmlFor="interests" className="form-label-profile">
                 {currentUser.role === 'mentor' ? 'Industry Expertise' : 'Startup Interests'}
              </Label>
              <Textarea id="interests" name="interests" value={formData.interests} onChange={handleInputChange} readOnly={!isEditMode} placeholder="e.g., EdTech, AI Applications (comma-separated)" className={cn("form-input-profile form-textarea-profile", !isEditMode && "bg-slate-100/50 cursor-not-allowed")}/>
            </div>

            <div className="form-actions-profile">
              {isEditMode ? (
                <>
                  <Button onClick={toggleEditMode} variant="outline" className="btn-profile-page-secondary">
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                  <Button onClick={handleSaveChanges} className="btn-profile-page-primary" id="saveBtn">
                    <Save className="mr-2 h-4 w-4" /> Save Changes
                  </Button>
                </>
              ) : (
                <Button onClick={toggleEditMode} className="btn-profile-page-primary" id="editBtn">
                  <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Student Specific Section */}
        {currentUser.role === 'student' && studentIdeas.length > 0 && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-6 text-dark flex items-center">
                <Lightbulb className="w-6 h-6 mr-3 text-primary"/> My Startup Ideas
            </h2>
            <div className="ideas-grid-profile">
              {studentIdeas.map(idea => (
                <div key={idea.id} className="idea-card-profile">
                  <h3 className="idea-title-profile">
                    {idea.status === 'Approved' || idea.status === 'FeedbackProvided' ? <CheckCircle2 className="w-5 h-5 mr-2 text-success" /> : <Lightbulb className="w-5 h-5 mr-2 text-warning" />}
                    {idea.title}
                  </h3>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-2 h-10">{idea.description}</p>
                  <span className={cn(
                    "idea-status-profile",
                    idea.status === 'Approved' || idea.status === 'FeedbackProvided' ? 'status-profile-approved' : 'status-profile-pending'
                  )}>
                    {idea.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;

