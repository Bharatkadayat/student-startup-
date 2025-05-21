
"use client";

import React, { useState, useEffect, ChangeEvent, useRef, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User, Idea } from '@/lib/types';
// Removed mockIdeas. Student ideas will be fetched from Firestore in future.
import { cn } from '@/lib/utils';
import {
  Rocket,
  ArrowLeft,
  Camera,
  Edit2,
  Save,
  X,
  ListChecks,
  Linkedin,
  Github,
  Twitter,
  Globe,
  UserCircle2 as UserIcon, // Renamed to avoid conflict
  Home,
  Lightbulb as LightbulbIcon, // Renamed to avoid conflict
  MessageSquare as MessageSquareIcon,
  CalendarDays,
  Settings as SettingsIcon, // Renamed to avoid conflict
  Users as UsersIconLucide // Renamed to avoid conflict
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label"; 
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';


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
  const router = useRouter();
  const { toast } = useToast();
  const [isEditMode, setIsEditMode] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const getRoleSpecificTitlePlaceholder = useCallback(() => {
    if (!currentUser) return 'Nexus Member';
    switch (currentUser.role) {
      case 'student': return 'Aspiring Innovator / Student Founder';
      case 'mentor': return 'Industry Mentor';
      // Removed admin case as admin dashboard is deleted
      default: return 'Nexus Member';
    }
  }, [currentUser]);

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
  
  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (currentUser && hasMounted) {
      const savedProfileRaw = localStorage.getItem(`profile_${currentUser.id}`);
      if (savedProfileRaw) {
        try {
          const savedProfile = JSON.parse(savedProfileRaw) as Partial<FormData & { avatarDataUrl: string | null }>;
          setFormData({
            name: savedProfile.name || currentUser.name || '',
            roleSpecificTitle: savedProfile.roleSpecificTitle || getRoleSpecificTitlePlaceholder(),
            bio: savedProfile.bio || '',
            university: savedProfile.university || '',
            major: savedProfile.major || '',
            skills: savedProfile.skills || '',
            interests: savedProfile.interests || '',
          });
          setAvatarPreview(savedProfile.avatarDataUrl || null);
        } catch (error) {
          console.error("Failed to parse saved profile data:", error);
          // Fallback if parsing fails
          setFormData({
            name: currentUser.name || '',
            roleSpecificTitle: getRoleSpecificTitlePlaceholder(),
            bio: '', university: '', major: '', skills: '', interests: '',
          });
          setAvatarPreview(null);
        }
      } else {
        // No saved profile, set defaults or empty
         setFormData({
            name: currentUser.name || '',
            roleSpecificTitle: getRoleSpecificTitlePlaceholder(),
            bio: '', university: '', major: '', skills: '', interests: '',
          });
        setAvatarPreview(null);
      }
    }
  }, [currentUser, hasMounted, getRoleSpecificTitlePlaceholder]);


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

  const [saveButtonText, setSaveButtonText] = useState<React.ReactNode>(<><Save className="mr-2 h-4 w-4" /> Save Changes</>);

  const handleSaveChanges = () => {
    if (currentUser) {
      const profileDataToSave = {
        ...formData,
        avatarDataUrl: avatarPreview,
      };
      try {
        localStorage.setItem(`profile_${currentUser.id}`, JSON.stringify(profileDataToSave));
        // No longer update mockUsers, this is purely localStorage based for profile edits
        toast({ title: "Profile Saved!", description: "Your changes have been saved locally." });
        setSaveButtonText(<><CheckCircle2 className="mr-2 h-4 w-4" /> Saved!</>); // Using CheckCircle2 for consistency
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
  
  const toggleEditMode = () => {
    if (isEditMode && currentUser) { 
      setSaveButtonText(<><Save className="mr-2 h-4 w-4" /> Save Changes</>);
      const savedProfileRaw = localStorage.getItem(`profile_${currentUser.id}`);
      if (savedProfileRaw) {
        const savedProfile = JSON.parse(savedProfileRaw) as Partial<FormData & { avatarDataUrl: string | null }>;
        setFormData({
          name: savedProfile.name || currentUser.name || '',
          roleSpecificTitle: savedProfile.roleSpecificTitle || getRoleSpecificTitlePlaceholder(),
          bio: savedProfile.bio || '',
          university: savedProfile.university || '',
          major: savedProfile.major || '',
          skills: savedProfile.skills || '',
          interests: savedProfile.interests || '',
        });
        setAvatarPreview(savedProfile.avatarDataUrl || null);
      } else {
         setFormData({
            name: currentUser.name || '',
            roleSpecificTitle: getRoleSpecificTitlePlaceholder(),
            bio: '', university: '', major: '', skills: '', interests: '',
          });
        setAvatarPreview(null);
      }
    }
    setIsEditMode(!isEditMode);
  };


  const getDashboardLink = useCallback(() => {
    if (!currentUser) return "/"; // Should ideally not happen due to AuthGuard
    switch (currentUser.role) {
      case 'student': return '/student/dashboard';
      case 'mentor': return '/mentor/dashboard';
      // Removed admin case
      default: return '/'; // Fallback to landing page
    }
  }, [currentUser]);
  
  const getInitials = (name: string = "") => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const avatarSrc = avatarPreview || `https://placehold.co/120x120.png?text=${getInitials(formData.name || currentUser?.name || 'U')}`;

  // Student ideas section will be empty until Firestore integration
  const studentIdeas: Idea[] = useMemo(() => [], []);


  if (!hasMounted || !currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen"> {/* Uses global dark background */}
        <Rocket className="h-12 w-12 animate-bounce text-primary" />
      </div>
    );
  }
  
  return (
    <div className={cn("flex flex-col min-h-screen text-light", isEditMode && "edit-mode")}>
      {/* Custom Header for Profile Page */}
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
                key={avatarSrc} 
                src={avatarSrc}
                alt={formData.name || currentUser.name || "User"}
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
                    placeholder="Your Full Name"
                  />
                ) : (
                  <span>{formData.name || currentUser.name}</span>
                )}
              </div>
               {isEditMode ? (
                <Textarea
                  name="roleSpecificTitle"
                  value={formData.roleSpecificTitle}
                  onChange={handleInputChange}
                  className="form-input-profile-page form-textarea-profile-page my-2 text-sm"
                  placeholder={getRoleSpecificTitlePlaceholder()}
                  rows={1} 
                />
              ) : (
                <p className="profile-role-page">{formData.roleSpecificTitle || getRoleSpecificTitlePlaceholder()}</p>
              )}
              {isEditMode ? (
                <Textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="form-input-profile-page form-textarea-profile-page profile-bio-input-active"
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
          
          {currentUser.role === 'student' && studentIdeas.length > 0 && (
            <div className="mt-10 pt-8 border-t border-border/30">
              <h3 className="text-xl font-semibold mb-6 text-light">My Submitted Ideas</h3>
              <div className="ideas-grid-profile">
                {studentIdeas.map((idea) => (
                  <div key={idea.id} className="idea-card-profile">
                    <h4 className="idea-title-profile">{idea.title}</h4>
                    <Badge 
                      className={cn(
                        "idea-status-profile",
                        idea.status === 'Approved' && 'status-profile-approved',
                        (idea.status === 'Pending Review' || idea.status === 'Under Review') && 'status-profile-pending',
                        idea.status === 'FeedbackProvided' && 'status-profile-feedback', // Assuming a feedback style
                        idea.status === 'Rejected' && 'status-profile-rejected'
                      )}
                    >
                      {idea.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
