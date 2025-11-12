'use client';
{/* created with AI assistance */}
import Loading from '@/components/Loading';

// Define packageName to prevent build errors
const packageName = "Bug Bounty";

export default function GlobalLoading() {
  return <Loading size="large" fullScreen={true} message="Loading page..." />;
} 