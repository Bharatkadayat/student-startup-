
"use client";

import React, { useState, useEffect, ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { User } from '@/lib/types';
import { mockIdeas } from '@/lib/mock-data'; // For student's idea list placeholder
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
  GraduationCap as GraduationCapIcon, // Renamed to avoid conflict
  Briefcase,
  ListChecks,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface FormData {
  name: string;
  roleSpecificTitle: string; // e.g., "Founder, EduTech Solutions" or "Industry Expert"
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
  }, []);

  useEffect(() => {
    if (currentUser) {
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
        university: currentUser.role === 'student' ? 'Stanford University (Placeholder)' : '',
        major: currentUser.role === 'student' ? 'Computer Science (Placeholder)' : '',
        skills: currentUser.role === 'student' ? 'AI/ML, Product Design, Python' : currentUser.role === 'mentor' ? 'Business Strategy, Funding, Product Market Fit' : 'System Admin, User Support',
        interests: currentUser.role === 'student' ? 'EdTech, AI Applications, Sustainable Tech' : currentUser.role === 'mentor' ? 'AI, SaaS, FinTech' : 'Platform Stability, User Experience',
      });
      setAvatarPreview(`https://placehold.co/120x120.png?text=${currentUser.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}`);
    }
  }, [currentUser]);

  const studentIdeas = mockIdeas.filter(
    (idea) => idea.studentId === currentUser?.id
  ).slice(0, 2);


  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarPreview(URL.createObjectURL(file));
      // In a real app, you'd upload the file here.
      console.log('New avatar selected:', file.name);
      toast({ title: "Avatar Updated (Preview)", description: "Save changes to persist." });
    }
  };

  const toggleEditMode = () => {
    if (isEditMode) { // If canceling edit mode
      // Revert changes
      if (currentUser) {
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
          university: currentUser.role === 'student' ? 'Stanford University (Placeholder)' : '',
          major: currentUser.role === 'student' ? 'Computer Science (Placeholder)' : '',
          skills: currentUser.role === 'student' ? 'AI/ML, Product Design, Python' : currentUser.role === 'mentor' ? 'Business Strategy, Funding, Product Market Fit' : 'System Admin, User Support',
          interests: currentUser.role === 'student' ? 'EdTech, AI Applications, Sustainable Tech' : currentUser.role === 'mentor' ? 'AI, SaaS, FinTech' : 'Platform Stability, User Experience',
        });
         setAvatarPreview(`https://placehold.co/120x120.png?text=${currentUser.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}`);
      }
    }
    setIsEditMode(!isEditMode);
  };

  const handleSaveChanges = () => {
    // In a real app, send formData and avatar to the backend
    console.log('Saving profile:', formData);
    if (currentUser) {
        // Update mock user data (for demo purposes)
        const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            mockUsers[userIndex].name = formData.name;
            // Other fields are not directly on the User object in mock data,
            // but this is where you'd update them in a real backend.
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
      <div className="flex justify-center items-center min-h-screen">
        <Rocket className="h-12 w-12 animate-ping text-primary" />
      </div>
    );
  }
  
  const getRoleBadgeClass = (role: User['role']) => {
    switch (role) {
      case 'student': return 'badge-student-profile-page';
      case 'mentor': return 'badge-mentor-profile-page';
      case 'admin': return 'badge-admin-profile-page';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col"> {/* Removed body-profile-page, global dark theme applies */}
      {/* Custom Header for Profile Page */}
      <header className="header-profile-page sticky top-0 z-30">
        <Link href="/" className="logo-profile-page">
          <div className="logo-icon-profile-page">
            <Rocket />
          </div>
          <span className="logo-text-profile-page">Nexus</span>
        </Link>
        <Link href={getDashboardLink()}>
          <Button variant="ghost" className="btn-profile-page-secondary">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </header>

      <main className="profile-container-page flex-grow">
        <div className="profile-card-page">
          {/* Profile Header Section */}
          <div className="profile-header-profile-page">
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
                <div className="profile-avatar-page bg-muted flex items-center justify-center text-4xl font-semibold">
                  {formData.name?.charAt(0).toUpperCase()}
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
                style={{ display: 'none' }}
              />
            </div>
            <div className="profile-info-profile-page">
              {isEditMode ? (
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="profile-name-input-profile text-3xl font-bold mb-2"
                />
              ) : (
                <h1 className="profile-name-page">{formData.name}</h1>
              )}
              <div className={cn("role-badge-profile-page", getRoleBadgeClass(currentUser.role))}>
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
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

          {/* Profile Form Section */}
          <div className="profile-form-profile">
            <div className="form-group-profile">
              <label htmlFor="email" className="form-label-profile">Email</label>
              <Input
                id="email"
                type="email"
                value={currentUser.email}
                readOnly
                className="form-input-profile bg-slate-700/30 cursor-not-allowed"
              />
            </div>

            <div className="form-group-profile">
              <label htmlFor="university" className="form-label-profile">University / Company</label>
              <Input
                id="university"
                name="university"
                type="text"
                value={formData.university}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
              />
            </div>

            <div className="form-group-profile">
              <label htmlFor="major" className="form-label-profile">Major / Department</label>
              <Input
                id="major"
                name="major"
                type="text"
                value={formData.major}
                onChange={handleInputChange}
                readOnly={!isEditMode}
                className={cn("form-input-profile", !isEditMode && "bg-slate-700/30 cursor-not-allowed")}
              />
            </div>

             <div className="form-group-profile">
              <label htmlFor="skills" className="form-label-profile">Skills</label>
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
              <label htmlFor="interests" className="form-label-profile">Startup Interests / Expertise</label>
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
              {isEditMode && (
                <Button onClick={toggleEditMode} variant="outline" className="btn-profile-page-secondary">
                  <X className="mr-2 h-4 w-4" /> Cancel
                </Button>
              )}
              <Button
                onClick={isEditMode ? handleSaveChanges : toggleEditMode}
                className="btn-profile-page-primary"
              >
                {isEditMode ? <Save className="mr-2 h-4 w-4" /> : <Edit2 className="mr-2 h-4 w-4" />}
                {isEditMode ? 'Save Changes' : 'Edit Profile'}
              </Button>
            </div>
          </div>
        </div>

        {/* Role Specific Section - Student Ideas */}
        {currentUser.role === 'student' && studentIdeas.length > 0 && (
          <div className="profile-card-page mt-8">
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
         {/* Placeholder for Mentor Specific Section */}
        {currentUser.role === 'mentor' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary">Mentoring Focus</h2>
             <div className="detail-item-profile">
                <div className="detail-label-profile">Areas of Expertise</div>
                <div className="detail-value-profile text-slate-300">{formData.skills} (Example)</div>
              </div>
              <div className="detail-item-profile">
                <div className="detail-label-profile">Industry Experience</div>
                <div className="detail-value-profile text-slate-300">{formData.interests} (Example)</div>
              </div>
              {/* Add list of assigned students or ideas here */}
          </div>
        )}

        {/* Placeholder for Admin Specific Section */}
        {currentUser.role === 'admin' && (
          <div className="profile-card-page mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary">Admin Dashboard Quick Links</h2>
            <div className="space-y-2">
                <Link href="/admin/user-management">
                    <Button variant="outline" className="w-full justify-start btn-profile-page-secondary">
                        <UsersIcon className="mr-2 h-4 w-4" /> Manage Users
                    </Button>
                </Link>
                {/* Add more admin links here */}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default ProfilePage