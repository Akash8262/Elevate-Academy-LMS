import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const ContactPage: React.FC = () => {
  const { db, submitPublicForm } = useLms();
  const [formType, setFormType] = useState<'contact' | 'inquiry'>('inquiry');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Course & Level Guidance');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.includes('@') || message.trim().length < 5) {
      setError('Please enter your name, a valid email address, and a brief message.');
      return;
    }
    setError('');
    submitPublicForm({
      formType,
      fullName: fullName.trim(),
      email: email.trim(),
      topic,
      message: message.trim(),
    });
    setFullName('');
    setEmail('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 h-fit">
        <h1 className="text-2xl font-bold text-[#252821]">Contact & Inquiry</h1>
        <p className="text-xs text-[#77796F] leading-relaxed">
          Reach out regarding student enrollment, cohort placement, or white-label LMS evaluation.
          Submissions persist in the Standard database and appear under Admin Reports & Forms.
        </p>

        <div className="space-y-3 pt-2 text-xs text-[#252821] border-t border-[#E5E3DC]">
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#315C4B]" />
            <span>{db.settings.contactEmail}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#315C4B]" />
            <span>{db.settings.contactPhone}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#315C4B]" />
            <span>{db.settings.addressLine}</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6">
        {submitted && (
          <div className="mb-4 p-3 rounded-[6px] bg-[#EBF1EE] border border-[#397653]/30 text-xs text-[#397653] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Your submission has been recorded in persistent Standard storage.</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-[6px] bg-[#F6EFE8] border border-[#B84A43]/30 text-xs text-[#B84A43]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Form Type</label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as 'contact' | 'inquiry')}
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              >
                <option value="inquiry">Student Inquiry Form</option>
                <option value="contact">General Contact Form</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252821] mb-1">Message *</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your question or learning goals..."
              className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Submit Form
          </button>
        </form>
      </div>
    </div>
  );
};
