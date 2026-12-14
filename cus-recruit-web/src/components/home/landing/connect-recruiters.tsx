"use client";

import Image from "next/image";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { BsPerson, BsQuestionCircle } from "react-icons/bs";
import { VscOpenPreview } from "react-icons/vsc";
import { FaRegHeart } from "react-icons/fa6";
import { MdOutlinePersonSearch } from "react-icons/md";
import { LiaTelegram } from "react-icons/lia";
import { HiOutlineCalendar } from "react-icons/hi2";
import { SlShare } from "react-icons/sl";

interface RecruiterFeatureCard {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  iconBorder: string;
}

const RECRUITER_FEATURES: RecruiterFeatureCard[] = [
  {
    id: "direct-recruiter-chat",
    title: "Direct Recruiter Chat",
    description: "Message recruiters directly from any job or application.",
    image: "/connectWithImgs/Chat with Recruiter.png",
    icon: IoChatboxEllipsesOutline,
    iconBg: "bg-[#EFF6FF]",
    iconColor: "text-[#2563EB]",
    iconBorder: "border-[#DBEAFE]",
  },
  {
    id: "recruiter-contact-card",
    title: "Recruiter Contact Card",
    description: "View the assigned recruiter with their role, availability and contact options.",
    image: "/connectWithImgs/Recruiter Contact Card.png",
    icon: BsPerson,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-[#10B981]",
    iconBorder: "border-[#D1FAE5]",
  },
  {
    id: "request-recruiter-review",
    title: "Request Recruiter Review",
    description: "Ask a recruiter to personally review your profile and give feedback.",
    image: "/connectWithImgs/Request Recruiter Review.png",
    icon: VscOpenPreview,
    iconBg: "bg-[#F5F3FF]",
    iconColor: "text-[#8B5CF6]",
    iconBorder: "border-[#EDE9FE]",
  },
  {
    id: "ask-about-this-job",
    title: "Ask About This Job",
    description: "Have questions about the role, team or process? Ask the recruiter directly.",
    image: "/connectWithImgs/Ask About This Job.png",
    icon: BsQuestionCircle,
    iconBg: "bg-[#FFFBEB]",
    iconColor: "text-[#F59E0B]",
    iconBorder: "border-[#FEF3C7]",
  },
  {
    id: "express-interest",
    title: "Express Interest",
    description: "Show the recruiter you're interested with one click. They'll be notified directly.",
    image: "/connectWithImgs/Frame 618.png",
    icon: FaRegHeart,
    iconBg: "bg-[#FFF1F2]",
    iconColor: "text-[#F43F5E]",
    iconBorder: "border-[#FFE4E6]",
  },
  {
    id: "recruiter-match",
    title: "Recruiter Match",
    description: "We connect you with the right recruiter based on job, department or location.",
    image: "/connectWithImgs/Find the Right Recruiter.png",
    icon: MdOutlinePersonSearch,
    iconBg: "bg-[#F0F9FF]",
    iconColor: "text-[#0284C7]",
    iconBorder: "border-[#E0F2FE]",
  },
  {
    id: "application-follow-up",
    title: "Application Follow-Up",
    description: "Send a structured follow-up to check your application status.",
    image: "/connectWithImgs/Application Follow-Up.png",
    icon: LiaTelegram,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-[#059669]",
    iconBorder: "border-[#A7F3D0]",
  },
  {
    id: "request-an-interview",
    title: "Request an Interview",
    description: "Ask for an interview or choose from available recruiter time slots.",
    image: "/connectWithImgs/Request an Interview.png",
    icon: HiOutlineCalendar,
    iconBg: "bg-[#FAF5FF]",
    iconColor: "text-[#9333EA]",
    iconBorder: "border-[#F3E8FF]",
  },
  {
    id: "share-with-recruiter",
    title: "Share With Recruiter",
    description: "Share your profile or a specific application with a recruiter or hiring manager.",
    image: "/connectWithImgs/Share Profile with Recruiter.png",
    icon: SlShare,
    iconBg: "bg-[#FFF7ED]",
    iconColor: "text-[#EA580C]",
    iconBorder: "border-[#FFEDD5]",
  },
];

export function ConnectRecruitersSection() {
  return (
    <section id="connect-recruiters" className="relative overflow-hidden bg-white pt-6 pb-20 md:pb-28">
      <div className="mx-auto w-full max-w-[1540px] px-6 sm:px-10 lg:px-14">
        {/* Section Header */}
        <div className="text-left mb-10 md:mb-12">
          <span className="text-[12.5px] sm:text-[13px] font-bold tracking-[0.16em] uppercase text-[#3B82F6]">
            FEATURES
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.15] mt-2.5">
            Connect directly with recruiters<span className="text-[#2563EB]">.</span>
          </h2>
          <p className="mt-2.5 text-slate-500 text-sm sm:text-base md:text-[17px] font-normal leading-relaxed max-w-3xl">
            Get the right guidance, clear your doubts and move forward faster — from application to interview.
          </p>
        </div>

        {/* 3x3 Grid of 9 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
          {RECRUITER_FEATURES.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                style={{
                  borderColor: "#ECEFF5",
                  backgroundColor: "#FEFEFE",
                }}
                className="group relative min-h-[160px] sm:min-h-[175px] rounded-[22px] border !border-[#ECEFF5] !bg-[#FEFEFE] p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.02)] transition-all duration-300 hover:shadow-md flex items-start justify-between gap-4 sm:gap-5 overflow-hidden"
              >
                {/* Left: Round React Icon Badge (increased size, no border) */}
                <div
                  className={`h-[52px] w-[52px] sm:h-[58px] sm:w-[58px] rounded-full ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon className="text-[25px] sm:text-[28px]" />
                </div>

                {/* Middle: Title & Description */}
                <div className="flex-1 min-w-0 pr-1">
                  <h3 className="text-[16px] sm:text-[17.5px] font-bold text-slate-900 leading-snug tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[13px] sm:text-[13.5px] text-slate-500 leading-relaxed font-normal">
                    {card.description}
                  </p>
                </div>

                {/* Right: Mockup Illustration Image from public/connectWithImgs */}
                <div className="relative shrink-0 w-[115px] sm:w-[130px] lg:w-[138px] h-[95px] sm:h-[105px] lg:h-[110px] flex items-center justify-center self-center">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 115px, (max-width: 1024px) 130px, 138px"
                    className="object-contain transition-transform duration-300 group-hover:scale-102"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
