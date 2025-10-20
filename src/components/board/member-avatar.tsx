"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

interface MemberAvatarProps {
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  size?: "sm" | "md" | "lg";
  showTooltip?: boolean;
}

export function MemberAvatar({
  userName,
  userEmail,
  userAvatar,
  size = "md",
  showTooltip = true,
}: MemberAvatarProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const avatarRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base",
  };

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getColorFromName = (name: string) => {
    // Generate a consistent color based on the name
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-yellow-500",
      "bg-red-500",
      "bg-teal-500",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  useEffect(() => {
    if (isHovered && avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect();
      setTooltipPosition({
        top: rect.top - 10,
        left: rect.left + rect.width / 2,
      });
    }
  }, [isHovered]);

  const avatarContent = userAvatar ? (
    <img
      src={userAvatar}
      alt={userName}
      className={`${sizeClasses[size]} rounded-full object-cover`}
    />
  ) : (
    <div
      className={`${
        sizeClasses[size]
      } rounded-full flex items-center justify-center text-white font-medium ${getColorFromName(
        userName
      )}`}
    >
      {getInitials(userName)}
    </div>
  );

  if (!showTooltip) {
    return avatarContent;
  }

  return (
    <>
      <div
        ref={avatarRef}
        className="inline-block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {avatarContent}
      </div>
      {isHovered &&
        createPortal(
          <div
            className="fixed z-[9999] px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap transition-opacity shadow-lg pointer-events-none"
            style={{
              top: `${tooltipPosition.top}px`,
              left: `${tooltipPosition.left}px`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="font-medium">{userName}</div>
            {userEmail && (
              <div className="text-gray-300 text-xs mt-0.5">{userEmail}</div>
            )}
            <div
              className="absolute top-full left-1/2 -mt-1 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"
              style={{ transform: "translateX(-50%)" }}
            />
          </div>,
          document.body
        )}
    </>
  );
}
