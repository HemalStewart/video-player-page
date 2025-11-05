'use client'

import Image from "next/image";

import NewPlayer from "@/components/NewPlayer";
import ImageCarousel from "@/components/ImageCarousel";
import CourseTabs from "@/components/CourseTabs";

const handleBack = () => {
  console.log('Navigating back...');
};

export default function VideoPage() {
  return (
    <div className="flex flex-col min-h-screen w-full bg-white gap-8 p-4">
      
      
      <NewPlayer 
        courseId={1} 
        onBack={handleBack} 
      />
      
      <CourseTabs />
      <ImageCarousel />

    </div>
  );
}