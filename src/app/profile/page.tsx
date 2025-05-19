
"use client";

import React, { useState, useEffect, ChangeEvent, useRef, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User, Idea } from '@/lib/types';
import { mockIdeas, mockUsers } from '@/lib/mock-data'; 
import { cn } from '@/lib/utils';
import {
  Rocket,
  ArrowLeft,
  Camera,
  Edit2,
  Save,
  X,
  Mail, // Not used in this version of profile page
  Building, // Not used
  BriefcaseBusiness, // Not used
  ListChecks,
  Sparkles, // Not used
  Linkedin,
  Github,
  Twitter,
  Globe,
  UserCircle2, // For placeholder nav item
  Home, // For placeholder nav item
  Lightbulb, // For placeholder nav item
  MessageSquare as MessageSquareIcon, // For placeholder nav item
  CalendarDays, // For placeholder nav item
  Settings, // For placeholder nav item
  Users // For placeholder nav item
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label"; 
import { useRouter } from 'next/navigation';


interface FormData {
  name: string;
  roleSpecificTitle: string; // e.g., "Founder, EduTech Solutions" from your HTML
  bio: string;
  university: string;
  major: string;
  skills: string;
  interests: string;
}

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isEditMode, setIsEditMode] = useState(false);
  
  const getRoleSpecificTitlePlaceholder = useCallback(() => {
    if (!currentUser) return 'Nexus Member';
    switch (currentUser.role) {
      case 'student': return 'Aspiring Innovator / Student Founder';
      case 'mentor': return 'Industry Mentor';
      case 'admin': return 'System Administrator';
      default: return 'Nexus Member';
    }
  }, [currentUser]);

  const [formData, setFormData] = useState<FormData>({
    name: currentUser?.name || '',
    roleSpecificTitle: getRoleSpecificTitlePlaceholder(),
    bio: 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.', // Placeholder from HTML
    university: 'Stanford University', // Placeholder
    major: 'Computer Science', // Placeholder
    skills: 'AI/ML, Product Design, Python, JavaScript', // Placeholder
    interests: 'EdTech, AI Applications, Educational Games, Learning Platforms', // Placeholder
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Load profile from localStorage or set defaults
  useEffect(() => {
    if (currentUser && hasMounted) {
      const savedProfileRaw = localStorage.getItem(`profile_${currentUser.id}`);
      if (savedProfileRaw) {
        try {
          const savedProfile = JSON.parse(savedProfileRaw) as Partial<FormData & { avatarDataUrl: string | null }>;
          setFormData({
            name: savedProfile.name || currentUser.name || 'Alex Johnson',
            roleSpecificTitle: savedProfile.roleSpecificTitle || 'Founder, EduTech Solutions',
            bio: savedProfile.bio || 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.',
            university: savedProfile.university || 'Stanford University',
            major: savedProfile.major || 'Computer Science',
            skills: savedProfile.skills || 'AI/ML, Product Design, Python, JavaScript',
            interests: savedProfile.interests || 'EdTech, AI Applications, Educational Games, Learning Platforms',
          });
          setAvatarPreview(savedProfile.avatarDataUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
        } catch (error) {
          console.error("Failed to parse saved profile data:", error);
          // Fallback to design's defaults if parsing fails
          setFormData({
            name: currentUser.name || 'Alex Johnson',
            roleSpecificTitle: 'Founder, EduTech Solutions',
            bio: 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.',
            university: 'Stanford University',
            major: 'Computer Science',
            skills: 'AI/ML, Product Design, Python, JavaScript',
            interests: 'EdTech, AI Applications, Educational Games, Learning Platforms',
          });
          setAvatarPreview("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
        }
      } else {
        // No saved profile, set to design's defaults
         setFormData({
            name: currentUser.name || 'Alex Johnson',
            roleSpecificTitle: 'Founder, EduTech Solutions', // Example based on role
            bio: 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.',
            university: 'Stanford University',
            major: 'Computer Science',
            skills: 'AI/ML, Product Design, Python, JavaScript',
            interests: 'EdTech, AI Applications, Educational Games, Learning Platforms',
          });
        setAvatarPreview("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
      }
    }
  }, [currentUser, hasMounted]);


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
        toast({ title: "Avatar Preview Updated", description: "Save changes to apply the new avatar." });
      };
      reader.readAsDataURL(file);
    }
  };

  const [saveButtonText, setSaveButtonText] = useState(<><Save className="mr-2 h-4 w-4" /> Save Changes</>);


  const toggleEditMode = () => {
    if (isEditMode && currentUser) { // Revert to saved state on cancel
      const savedProfileRaw = localStorage.getItem(`profile_${currentUser.id}`);
      // Reset button text
      setSaveButtonText(<><Save className="mr-2 h-4 w-4" /> Save Changes</>);
      if (savedProfileRaw) {
        const savedProfile = JSON.parse(savedProfileRaw) as Partial<FormData & { avatarDataUrl: string | null }>;
        setFormData({
          name: savedProfile.name || currentUser.name || 'Alex Johnson',
          roleSpecificTitle: savedProfile.roleSpecificTitle || 'Founder, EduTech Solutions',
          bio: savedProfile.bio || 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.',
          university: savedProfile.university || 'Stanford University',
          major: savedProfile.major || 'Computer Science',
          skills: savedProfile.skills || 'AI/ML, Product Design, Python, JavaScript',
          interests: savedProfile.interests || 'EdTech, AI Applications, Educational Games, Learning Platforms',
        });
        setAvatarPreview(savedProfile.avatarDataUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
      } else {
         setFormData({
            name: currentUser.name || 'Alex Johnson',
            roleSpecificTitle: 'Founder, EduTech Solutions',
            bio: 'Computer Science graduate building innovative edtech solutions. Passionate about making education accessible through technology.',
            university: 'Stanford University',
            major: 'Computer Science',
            skills: 'AI/ML, Product Design, Python, JavaScript',
            interests: 'EdTech, AI Applications, Educational Games, Learning Platforms',
          });
        setAvatarPreview("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80");
      }
    }
    setIsEditMode(!isEditMode);
  };

  const handleSaveChanges = () => {
    if (currentUser) {
      const profileDataToSave = {
        ...formData,
        avatarDataUrl: avatarPreview,
      };
      try {
        localStorage.setItem(`profile_${currentUser.id}`, JSON.stringify(profileDataToSave));
        
        const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            mockUsers[userIndex] = {
                ...mockUsers[userIndex],
                name: formData.name,
            };
        }
        toast({ title: "Profile Saved!", description: "Your changes have been saved locally." });
        setSaveButtonText(<><CheckCircle2 className="mr-2 h-4 w-4" /> Saved!</>);
        setTimeout(() => {
          setSaveButtonText(<><Save className="mr-2 h-4 w-4" /> Save Changes</>);
        }, 2000);

      } catch (error) {
        toast({ title: "Error Saving Profile", description: "Could not save profile to local storage. It might be full.", variant: "destructive" });
        console.error("Error saving to localStorage:", error);
      }
    }
    setIsEditMode(false);
  };

  const getDashboardLink = useCallback(() => {
    if (!currentUser) return "/";
    switch (currentUser.role) {
      case 'student': return '/student/dashboard';
      case 'mentor': return '/mentor/dashboard';
      case 'admin': return '/'; 
      default: return '/';
    }
  }, [currentUser]);
  
  const avatarToDisplay = avatarPreview || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&q=80";


  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-darker">
        <Rocket className="h-12 w-12 animate-bounce text-primary" />
      </div>
    );
  }
  
  return (
    <div className={cn("flex flex-col min-h-screen text-light", isEditMode && "edit-mode")}>
      <header className="header-profile-page">
        <Link href="/" className="logo-profile-page">
          <div className="logo-icon-profile-page">
            <Rocket />
          </div>
          <span className="logo-text-profile-page">Nexus</span>
        </Link>
        <Button asChild className="btn-profile-page-secondary">
          <Link href={getDashboardLink()}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      </header>

      <main className="profile-container-page">
        <div className="glass-card-profile-page">
          <div className="profile-header-profile-page">
            <div className="profile-avatar-container-profile" onClick={() => isEditMode && fileInputRef.current?.click()}>
              <Image
                key={avatarToDisplay} 
                src={avatarToDisplay}
                alt={formData.name || "User"}
                width={120}
                height={120}
                className="profile-avatar-page"
                data-ai-hint="person user"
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
                disabled={!isEditMode}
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
                  className="form-input-profile-page form-textarea-profile-page my-2 text-sm"
                  placeholder={getRoleSpecificTitlePlaceholder()}
                  rows={2}
                />
              ) : (
                <p className="profile-role-page">{formData.roleSpecificTitle || getRoleSpecificTitlePlaceholder()}</p>
              )}
              {isEditMode ? (
                <Textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="form-input-profile-page form-textarea-profile-page profile-bio-input" // Uses .edit-mode .profile-bio-input to show
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="profile-bio-page">{formData.bio || 'No bio yet. Click "Edit Profile" to add one!'}</p>
              )}
            </div>
          </div>

          <div className="profile-form-profile-page">
            <div className="form-group-profile-page">
              <Label htmlFor="email" className="form-label-profile-page">Email</Label>
              <Input id="email" type="email" value={currentUser.email} readOnly className={cn("form-input-profile-page", "bg-slate-700/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="university" className="form-label-profile-page">
                {currentUser.role === 'student' ? 'University' : 'Company / Organization'}
              </Label>
              <Input id="university" name="university" value={formData.university} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile-page", !isEditMode && "bg-slate-700/50 cursor-not-allowed")} placeholder={isEditMode ? (currentUser.role === 'student' ? 'Your University' : 'Your Company') : ''}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="major" className="form-label-profile-page">
                {currentUser.role === 'student' ? 'Major' : 'Department / Specialty'}
              </Label>
              <Input id="major" name="major" value={formData.major} onChange={handleInputChange} readOnly={!isEditMode} className={cn("form-input-profile-page", !isEditMode && "bg-slate-700/50 cursor-not-allowed")} placeholder={isEditMode ? (currentUser.role === 'student' ? 'Your Major' : 'Your Department') : ''}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="skills" className="form-label-profile-page">Skills</Label>
              <Input id="skills" name="skills" value={formData.skills} onChange={handleInputChange} readOnly={!isEditMode} placeholder={isEditMode ? "e.g., AI/ML, Product Design (comma-separated)" : ""} className={cn("form-input-profile-page", !isEditMode && "bg-slate-700/50 cursor-not-allowed")}/>
            </div>

            <div className="form-group-profile-page">
              <Label htmlFor="interests" className="form-label-profile-page">
                 {currentUser.role === 'mentor' ? 'Industry Expertise' : 'Startup Interests'}
              </Label>
              <Textarea id="interests" name="interests" value={formData.interests} onChange={handleInputChange} readOnly={!isEditMode} placeholder={isEditMode ? "e.g., EdTech, AI Applications (comma-separated)" : ""} className={cn("form-input-profile-page form-textarea-profile-page", !isEditMode && "bg-slate-700/50 cursor-not-allowed")}/>
            </div>

            <div className="form-actions-profile-page">
              {isEditMode ? (
                <>
                  <Button onClick={toggleEditMode} className="btn-profile-page-secondary cancel">
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                  <Button onClick={handleSaveChanges} className="btn-profile-page-primary" id="saveBtn">
                    {saveButtonText}
                  </Button>
                </>
              ) : (
                <Button onClick={toggleEditMode} className="btn-profile-page-primary" id="editBtn">
                  <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
          
          {/* No Student Ideas Section in this version, matching the HTML provided */}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;

