import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Clock, Share2 } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogData';
import { AdBanner } from '../components/AdBanner';

export const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#A1A1AA] hover:text-[#FFD21F]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all tutorials</span>
      </Link>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#A1A1AA]">
          <span className="bg-[#FFD21F] text-[#09090B] font-extrabold px-2.5 py-0.5 rounded">
            {post.category}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {post.readTime}
          </span>
          <span>·</span>
          <span>{post.date}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#FAFAFA] leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center justify-between pt-4 border-b-2 border-[#2B2B36] pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FFD21F] border-2 border-[#FAFAFA] flex items-center justify-center font-display font-extrabold text-sm text-[#09090B]">
              {post.author.charAt(0)}
            </div>
            <div>
              <span className="text-xs font-bold text-[#FAFAFA] block">{post.author}</span>
              <span className="font-mono text-[10px] text-[#71717A]">AlphaStudio Contributor</span>
            </div>
          </div>

          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              alert('Article link copied!');
            }}
            className="nb-btn-dark text-xs px-3.5 py-2 flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      <AdBanner format="leaderboard" slotName="Article Top Ad" />

      <div className="nb-card-static p-6 sm:p-10 space-y-6 text-[#D4D4D8] leading-relaxed text-sm sm:text-base">
        <div className="p-4 rounded-lg bg-[#0D0D12] border-2 border-[#2B2B36] italic text-[#A1A1AA]">
          &quot;{post.excerpt}&quot;
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#FAFAFA] pt-2">
            Zero-Cost Architecture Blueprint
          </h2>
          <p className="text-[#A1A1AA]">
            Commercial social and blog automation software marks up underlying AI tokens and cron runners by 100x. With AlphaStudio, you wire free official tiers directly together:
          </p>
          <ul className="list-disc pl-5 space-y-2 font-semibold text-[#FAFAFA]">
            <li>Google Gemini 1.5 Flash: 1,500 daily requests at $0.00.</li>
            <li>GitHub Actions cron workflows: 2,000 free Linux minutes per month.</li>
            <li>Blogger API v3 &amp; WordPress REST API v2: direct HTML publishing with zero paid plugins.</li>
          </ul>
        </div>
      </div>

      <AdBanner format="native" slotName="Article Bottom Ad" />
    </div>
  );
};
