import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LmsProvider } from './context/LmsContext';
import { PublicNavbar } from './components/PublicNavbar';
import { PublicFooter } from './components/PublicFooter';
import { ToastContainer } from './components/ToastContainer';
import { DoubtChatbot } from './components/DoubtChatbot';

import { HomePage } from './pages/HomePage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { WebinarsPage } from './pages/WebinarsPage';
import { WorkshopsPage } from './pages/WorkshopsPage';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StorePage } from './pages/StorePage';

import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { VideoLearningPage } from './pages/VideoLearningPage';
import { InstructorDashboardPage } from './pages/InstructorDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#252821]">
      <PublicNavbar />
      <ToastContainer />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          <Route path="/webinars" element={<WebinarsPage />} />
          <Route path="/workshops" element={<WorkshopsPage />} />
          <Route path="/store" element={<StorePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/dashboard" element={<StudentDashboardPage />} />
          <Route path="/learn/:courseId" element={<VideoLearningPage />} />
          <Route path="/learn" element={<Navigate to="/learn/crs-fullstack-101" replace />} />
          <Route path="/instructor" element={<InstructorDashboardPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <DoubtChatbot />
      <PublicFooter />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LmsProvider>
        <AppShell />
      </LmsProvider>
    </BrowserRouter>
  );
};

export default App;
