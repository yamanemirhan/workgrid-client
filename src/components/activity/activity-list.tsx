"use client";

import Link from "next/link";
import type { Activity } from "@/types/api";
import {
  getActivityTypeName,
  getActivityTypeIcon,
  getActivityTypeColor,
  formatActivityTime,
  getActivityEntityLink,
} from "@/lib/activity-helpers";

interface ActivityListProps {
  activities: Activity[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function ActivityList({
  activities,
  isLoading = false,
  emptyMessage = "No activities yet",
}: ActivityListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => {
        const entityLink = getActivityEntityLink(activity);

        return (
          <div
            key={activity.id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start space-x-3">
              {/* User Avatar or Icon */}
              <div className="flex-shrink-0">
                {activity.userAvatar ? (
                  <img
                    src={activity.userAvatar}
                    alt={activity.userName || "User"}
                    className="w-10 h-10 rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {activity.userName?.charAt(0).toUpperCase() || "?"}
                  </div>
                )}
              </div>

              {/* Activity Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    {/* User Name and Action */}
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      <span className="text-gray-600 dark:text-gray-400">
                        {activity.description}
                      </span>
                    </p>

                    {/* Entity Names */}
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      {activity.workspaceName && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          in{" "}
                          <span className="font-medium">
                            {activity.workspaceName}
                          </span>
                        </span>
                      )}
                      {activity.boardName && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          •{" "}
                          <span className="font-medium">
                            {activity.boardName}
                          </span>
                        </span>
                      )}
                      {activity.listName && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          •{" "}
                          <span className="font-medium">
                            {activity.listName}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Activity Type Badge */}
                  <div
                    className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium ${getActivityTypeColor(
                      activity.type,
                      activity.entityType ?? undefined
                    )}`}
                  >
                    <span className="mr-1">
                      {getActivityTypeIcon(
                        activity.type,
                        activity.entityType ?? undefined
                      )}
                    </span>
                    {getActivityTypeName(
                      activity.type,
                      activity.entityType ?? undefined
                    )}
                  </div>
                </div>

                {/* Time and Link */}
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {formatActivityTime(activity.createdAt)}
                  </span>
                  {entityLink && (
                    <Link
                      href={entityLink}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                    >
                      View →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
