import React, { useState } from 'react';
import { useLms } from '../context/LmsContext';

export const BlogPage: React.FC = () => {
  const { db } = useLms();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const activePost = db.blogPosts.find((p) => p.slug === activeSlug) || null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6">
        <h1 className="text-2xl font-bold text-[#252821]">Editorial & Pedagogy Notes</h1>
        <p className="text-sm text-[#77796F] mt-1">
          Articles on structured learning paths, assessment design, and academy operations.
        </p>
      </div>

      {activePost ? (
        <article className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#77796F]">
            <span>
              {activePost.category} · {activePost.publishedAt} · By {activePost.authorName}
            </span>
            <button
              type="button"
              onClick={() => setActiveSlug(null)}
              className="font-semibold text-[#315C4B] hover:underline"
            >
              ← All articles
            </button>
          </div>
          <h2 className="text-2xl font-bold text-[#252821]">{activePost.title}</h2>
          <p className="text-sm text-[#252821] leading-relaxed whitespace-pre-line">
            {activePost.content}
          </p>
        </article>
      ) : (
        <div className="space-y-4">
          {db.blogPosts.map((post) => (
            <div
              key={post.id}
              className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-2"
            >
              <div className="text-xs text-[#77796F]">
                <span className="font-semibold text-[#315C4B]">{post.category}</span> ·{' '}
                {post.publishedAt} · {post.authorName}
              </div>
              <h2 className="text-xl font-bold text-[#252821]">{post.title}</h2>
              <p className="text-sm text-[#77796F]">{post.excerpt}</p>
              <button
                type="button"
                onClick={() => setActiveSlug(post.slug)}
                className="pt-1 text-xs font-semibold text-[#315C4B] hover:underline"
              >
                Read full article →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
