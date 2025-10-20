"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* 404 Illustration */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-blue-600 dark:text-blue-400 mb-4">
            404
          </h1>
          <div className="w-64 h-64 mx-auto mb-6 relative">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Lost astronaut illustration */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-blue-300 dark:text-blue-600"
                strokeDasharray="5,5"
              >
                <animateTransform
                  attributeName="transform"
                  attributeType="XML"
                  type="rotate"
                  from="0 100 100"
                  to="360 100 100"
                  dur="20s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* Planet */}
              <circle
                cx="100"
                cy="100"
                r="50"
                className="fill-blue-500 dark:fill-blue-600"
              />
              <ellipse
                cx="100"
                cy="100"
                rx="70"
                ry="15"
                className="fill-blue-400 dark:fill-blue-700 opacity-50"
              />

              {/* Stars */}
              <circle
                cx="30"
                cy="30"
                r="2"
                className="fill-yellow-400 animate-pulse"
              />
              <circle
                cx="170"
                cy="40"
                r="2"
                className="fill-yellow-400 animate-pulse"
                style={{ animationDelay: "0.5s" }}
              />
              <circle
                cx="160"
                cy="160"
                r="2"
                className="fill-yellow-400 animate-pulse"
                style={{ animationDelay: "1s" }}
              />
              <circle
                cx="40"
                cy="170"
                r="2"
                className="fill-yellow-400 animate-pulse"
                style={{ animationDelay: "1.5s" }}
              />
            </svg>
          </div>
        </div>

        {/* Error Message */}
        <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Page Not Found
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for seems to have drifted into space.
          Let's get you back on track.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {user ? (
            <>
              <Link href="/dashboard">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  Go to Dashboard
                </Button>
              </Link>

              <Link href="/">
                <Button variant="outline" className="px-6 py-3 text-lg">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  Back to Home
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    />
                  </svg>
                  Go to Login
                </Button>
              </Link>

              <Link href="/">
                <Button variant="outline" className="px-6 py-3 text-lg">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  Back to Home
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Help Text */}
        <p className="mt-12 text-sm text-gray-500 dark:text-gray-500">
          If you believe this is an error, please{" "}
          <a
            href="mailto:support@workgrid.com"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            contact support
          </a>
          .
        </p>
      </div>
    </div>
  );
}
