"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/route-guards";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { ActivityList } from "@/components/activity/activity-list";
import { useGetWorkspaceActivities } from "@/hooks/use-activity";
import { useGetWorkspace } from "@/hooks/use-workspace";

export default function WorkspaceActivityPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;
  const [take, setTake] = useState(50);

  const { data: workspaceResponse, isLoading: isLoadingWorkspace } =
    useGetWorkspace(workspaceId);
  const {
    data: activitiesResponse,
    isLoading: isLoadingActivities,
    refetch,
  } = useGetWorkspaceActivities(workspaceId, take);

  const workspace = workspaceResponse?.data;
  const activities = activitiesResponse?.data || [];

  const handleLoadMore = () => {
    setTake((prev) => prev + 25);
  };

  return (
    <ProtectedRoute>
      <DashboardLayout workspaceId={workspaceId}>
        <div className="max-w-5xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <Link
                  href={`/workspace/${workspaceId}`}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </Link>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Activity Log
                  </h1>
                  {workspace && (
                    <p className="text-gray-600 mt-1">
                      All activities in{" "}
                      <span className="font-semibold">{workspace.name}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Refresh Button */}
              <button
                onClick={() => refetch()}
                disabled={isLoadingActivities}
                className="px-4 py-2 text-sm font-medium dark:bg-gray-800 dark:text-gray-300 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <svg
                    className={`w-4 h-4 ${
                      isLoadingActivities ? "animate-spin" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  <span>Refresh</span>
                </div>
              </button>
            </div>

            {/* Stats */}
            {!isLoadingActivities && activities.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 dark:bg-blue-900/20 dark:border-blue-800">
                <div className="flex items-center space-x-2">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Showing{" "}
                    <span className="font-semibold">{activities.length}</span>{" "}
                    {activities.length === 1 ? "activity" : "activities"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Activity List */}
          <div className="mb-8">
            <ActivityList
              activities={activities}
              isLoading={isLoadingActivities}
              emptyMessage="No activities in this workspace yet. Start creating boards, lists, and cards to see activity here!"
            />
          </div>

          {/* Load More Button */}
          {!isLoadingActivities &&
            activities.length > 0 &&
            activities.length === take && (
              <div className="flex justify-center">
                <button
                  onClick={handleLoadMore}
                  className="px-6 py-3 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Load More Activities
                </button>
              </div>
            )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
