import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogData';
import { AdBanner } from '../components/AdBanner';

export const Blog: React.FC = () => {
  const featuredPost = BLOG_POSTS[0];
  const regularPosts = BLOG_POSTS.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="font-mono text-xs font-extrabold uppercase px-3 py-1 rounded bg-[#FFD21F] text-[#09090B] border-2 border-[#FAFAFA] inline-block">
          Playbooks &amp; Tutorials
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          AlphaStudio Blog &amp; Automation Guides
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Step-by-step blueprints for Blogger automation, AEO checklists, Pinterest traffic funnels, and local shorts generation.
        </p>
      </div>

      {featuredPost && (
        <div className="nb-card-accent p-7 sm:p-10">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#A1A1AA]">
              <span className="bg-[#FFD21F] text-[#09090B] font-extrabold px-2.5 py-0.5 rounded">
                Featured
              </span>
              <span>{featuredPost.category}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {featuredPost.readTime}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#FAFAFA] leading-tight">
              <Link to={`/blog/${featuredPost.slug}`} className="hover:text-[#FFD21F] transition-colors">
                {featuredPost.title}
              </Link>
            </h2>

            <p className="text-sm text-[#A1A1AA] leading-relaxed">{featuredPost.excerpt}</p>

            <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
              <span className="font-mono text-xs text-[#D4D4D8]">
                By {featuredPost.author} · {featuredPost.date}
              </span>

              <Link
                to={`/blog/${featuredPost.slug}`}
                className="nb-btn-yellow text-xs px-5 py-2.5 flex items-center gap-1.5"
              >
                <span>Read Tutorial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <AdBanner format="leaderboard" slotName="Blog Mid Slot" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {regularPosts.map((post) => (
          <div key={post.id} className="nb-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA] mb-3">
                <span className="bg-[#181822] text-[#22D3EE] px-2 py-0.5 rounded border border-[#2B2B36]">
                  {post.category}
                </span>
                <span>·</span>
                <span>{post.readTime}</span>
              </div>

              <h3 className="font-display text-lg font-extrabold text-[#FAFAFA] mb-2 leading-snug">
                <Link to={`/blog/${post.slug}`} className="hover:text-[#FFD21F] transition-colors">
                  {post.title}
                </Link>
              </h3>

              <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">{post.excerpt}</p>
            </div>

            <div className="pt-4 border-t-2 border-[#2B2B36] flex items-center justify-between font-mono text-xs text-[#A1A1AA]">
              <span>{post.date}</span>
              <Link to={`/blog/${post.slug}`} className="text-[#FFD21F] font-bold hover:underline flex items-center gap-1">
                <span>Read</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
