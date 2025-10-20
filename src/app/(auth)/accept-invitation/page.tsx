"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  useAcceptInvitation,
  useAcceptInvitationPublic,
} from "@/hooks/use-workspace";
import { useAuth } from "@/contexts/auth-context";

function AcceptInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const token = searchParams.get("token");
  const acceptInvitation = useAcceptInvitation();
  const acceptInvitationPublic = useAcceptInvitationPublic();

  useEffect(() => {
    if (!token) {
      toast.error("Invalid invitation link");
      router.push("/login");
    }
  }, [token, router]);

  const handleAcceptWithAuth = async () => {
    if (!token) return;

    setIsProcessing(true);
    try {
      const result = await acceptInvitation.mutateAsync({ token });

      if (result.success) {
        toast.success(result.message || "Invitation accepted successfully!");
        router.push(`/workspace/${result.data?.workspaceId}`);
      } else {
        toast.error(result.message || "Failed to accept invitation");
      }
    } catch (error: any) {
      console.error("Failed to accept invitation:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to accept invitation. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAcceptWithEmail = async () => {
    if (!token || !email.trim()) return;

    setIsProcessing(true);
    try {
      const result = await acceptInvitationPublic.mutateAsync({
        token,
        email: email.trim(),
      });

      if (result.success) {
        toast.success(result.message || "Invitation accepted successfully!");
        // Redirect to login page after successful public acceptance
        router.push(
          "/login?message=Invitation accepted! Please login to access the workspace."
        );
      } else {
        toast.error(result.message || "Failed to accept invitation");
      }
    } catch (error: any) {
      console.error("Failed to accept invitation:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to accept invitation. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Invalid Invitation
          </h2>
          <p className="text-gray-600 mb-6">
            The invitation link is invalid or expired.
          </p>
          <Link href="/login">
            <Button className="w-full">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Accept Workspace Invitation
          </h2>
          <p className="text-gray-600 mt-2">
            You've been invited to join a workspace
          </p>
        </div>

        {user ? (
          /* User is logged in - show direct accept */
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Logged in as:</strong> {user.email}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Click accept to join the workspace with your current account.
              </p>
            </div>

            <Button
              onClick={handleAcceptWithAuth}
              disabled={isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isProcessing ? "Accepting..." : "Accept Invitation"}
            </Button>

            <div className="text-center">
              <Link
                href="/login?redirect=/accept-invitation"
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Not you? Login with different account
              </Link>
            </div>
          </div>
        ) : (
          /* User is not logged in - show email input for public accept */
          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isProcessing}
              />
            </div>

            <Button
              onClick={handleAcceptWithEmail}
              disabled={isProcessing || !email.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isProcessing ? "Accepting..." : "Accept Invitation"}
            </Button>

            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">Already have an account?</p>
              <Link
                href={`/login?redirect=/accept-invitation?token=${token}`}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Login instead
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
