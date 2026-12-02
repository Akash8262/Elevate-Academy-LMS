import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLms } from '../context/LmsContext';

export const RegisterPage: React.FC = () => {
  const { db, registerStudent, submitPublicForm } = useLms();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [levelId, setLevelId] = useState(db.levels[0]?.id || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerStudent({ fullName, email, levelId });
    if (!res.ok) {
      setError(res.error || 'Registration failed.');
      return;
    }
    submitPublicForm({
      formType: 'registration',
      fullName: fullName.trim(),
      email: email.trim(),
      topic: `Level Registration (${db.levels.find((l) => l.id === levelId)?.name || 'Beginner'})`,
      message: 'New student account created via registration page.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#252821]">Student Registration</h1>
          <p className="text-sm text-[#77796F] mt-1">
            Create a student profile and select your starting proficiency level.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-[6px] bg-[#F6EFE8] border border-[#B84A43]/30 text-xs text-[#B84A43]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#252821] mb-1">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Riya Deshmukh"
              className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252821] mb-1">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="riya.deshmukh@example.org"
              className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252821] mb-1">Starting Learning Level</label>
            <select
              value={levelId}
              onChange={(e) => setLevelId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
            >
              {db.levels.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  Level {lvl.rank}: {lvl.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Create Student Account
          </button>
        </form>

        <div className="text-xs text-[#77796F] pt-3 border-t border-[#E5E3DC]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#315C4B] hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};
