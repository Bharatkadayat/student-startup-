
"use client";

import React, { useState, useEffect, ChangeEvent, useRef } from 'react';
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
  // Lucide icons for form labels as per the HTML (placeholder for now)
  Mail, // For Email
  Building, // For University/Company
  BriefcaseBusiness, // For Major/Department
  ListChecks, // For Skills
  Sparkles, // For Interests
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label'; // For Shadcn form labels

interface FormData {
  name: string;
  roleSpecificTitle: string; // e.g., "Founder, EduTech Solutions" or "Industry Mentor"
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
    // No body class manipulation needed if using global dark theme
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

    let roleSpecificTitle = '';
    let bio = 'Nexus Launchpad Member.';
    let university = 'Not Specified';
    let major = 'Not Specified';
    let skills = 'Adaptability, Quick Learning';
    let interests = 'Innovation, Entrepreneurship';

    switch (user.role) {
      case 'student':
        roleSpecificTitle = 'Founder, EduTech Solutions';
        bio = 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.';
        university = 'Stanford University';
        major = 'Computer Science';
        skills = 'AI/ML, Product Design, Python, JavaScript';
        interests = 'EdTech, AI Applications, Educational Games, Learning Platforms';
        break;
      case 'mentor':
        roleSpecificTitle = 'Industry Mentor @ Nexus';
        bio = 'Experienced professional guiding the next generation of entrepreneurs. Specializing in SaaS and product strategy.';
        university = 'Tech Solutions Inc.';
        major = 'Product Management';
        skills = 'Business Strategy, Funding, Product Market Fit, Leadership, SaaS';
        interests = 'AI, SaaS, FinTech, EdTech, HealthTech';
        break;
      case 'admin':
        roleSpecificTitle = 'System Administrator';
        bio = 'Overseeing the Nexus Launchpad platform and ensuring smooth operations for students and mentors.';
        university = 'Nexus Launchpad HQ';
        major = 'Platform Operations';
        skills = 'System Administration, User Support, Technical Operations, Firebase';
        interests = 'Platform Stability, User Experience, Scalability, Cloud Infrastructure';
        break;
    }

    return {
      name: user.name || 'User Name',
      roleSpecificTitle,
      bio,
      university,
      major,
      skills,
      interests,
    };
  };
  
  useEffect(() => {
    if (currentUser) {
      setFormData(getInitialFormData(currentUser));
      // Using a consistent placeholder image
      setAvatarPreview(`https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80`);
    }
  }, [currentUser]);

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
      // Revert to original/last saved data if canceling
      if(currentUser) {
        setFormData(getInitialFormData(currentUser));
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
            // For now, we'll just update the name in the mock data for demonstration.
            // Also, roleSpecificTitle, bio etc. are not directly on the User object in mockUsers.
            // This part would need more robust state management if these fields were to persist beyond the session.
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

  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen"> {/* Uses global dark bg from body */}
        <Rocket className="h-12 w-12 animate-bounce text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen"> {/* Main page container */}
      {/* Custom Page Header */}
      <header className="header-profile-page">
        <Link href="/" className="logo-profile-page">
          <div className="logo-icon-profile-page">
            <Rocket /> {/* Corresponds to fas fa-rocket */}
          </div>
          <span className="logo-text-profile-page">Nexus</span>
        </Link>
        <Button asChild className="btn-profile-page-secondary">
          <Link href={getDashboardLink()}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      </header>

      {/* Profile Container */}
      <main className="profile-container-page">
        <div className={cn("glass-card-profile-page", isEditMode && "edit-mode-active")}> {/* Add active class for edit mode */}
          {/* Profile Header Section */}
          <div className="profile-header-profile-page">
            <div className="profile-avatar-container-profile" onClick={() => isEditMode && fileInputRef.current?.click()}>
              <Image
                src={avatarPreview || "https://placehold.co/120x120.png"}
                alt={formData.name || "User"}
                width={120}
                height={120}
                className="profile-avatar-page"
                data-ai-hint="profile user"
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
              {isEditMode ? (
                 <Textarea
                  name="roleSpecificTitle"
                  value={formData.roleSpecificTitle}
                  onChange={handleInputChange}
                  className="form-input-profile-page form-textarea-profile-page my-2"
                  placeholder="Your title, e.g., Founder, EduTech Solutions"
                />
              ) : (
                <p className="profile-role-page">{formData.roleSpecificTitle}</p>
              )}
              {isEditMode ? (
                <Textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="form-input-profile-page form-textarea-profile-page"
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="profile-bio-page">{formData.bio}</p>
              )}
            </div>
          </div>

          {/* Profile Form Section */}
          <div className="profile-form-profile-page">
            <div className="form-group-profile-page">
              <Label htmlFor="email" className="form-label-profile-page">Email</Label>
              <Input id="email" type="email" value={currentUser.email} readOnly className="form-input-profile-page bg-slate-800/50 cursor-not-allowed"/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="university" className="form-label-profile-page">
                {currentUser.role === 'student' ? 'University' : 'Company / Organization'}
              </Label>
              <Input id="university" name="university" value={formData.university} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile-page", !isEditMode && "bg-slate-800/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="major" className="form-label-profile-page">
                {currentUser.role === 'student' ? 'Major' : 'Department / Specialty'}
              </Label>
              <Input id="major" name="major" value={formData.major} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile-page", !isEditMode && "bg-slate-800/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="skills" className="form-label-profile-page">Skills</Label>
              <Input id="skills" name="skills" value={formData.skills} onChange={handleInputChange} readOnly={!isEditMode} placeholder="e.g., AI/ML, Product Design (comma-separated)" className={cn("form-input-profile-page", !isEditMode && "bg-slate-800/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="interests" className="form-label-profile-page">
                 {currentUser.role === 'mentor' ? 'Industry Expertise' : 'Startup Interests'}
              </Label>
              <Textarea id="interests" name="interests" value={formData.interests} onChange={handleInputChange} readOnly={!isEditMode} placeholder="e.g., EdTech, AI Applications (comma-separated)" className={cn("form-input-profile-page form-textarea-profile-page", !isEditMode && "bg-slate-800/50 cursor-not-allowed")}/>
            </div>

            <div className="form-actions-profile-page">
              {isEditMode ? (
                <>
                  <Button onClick={toggleEditMode} className="btn-profile-page-secondary cancel">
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
      </main>
    </div>
  );
};

export default ProfilePage;

