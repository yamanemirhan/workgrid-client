"use client";

import { useState } from "react";
import {
  MessageCircle,
  Upload,
  Send,
  User,
  FileImage,
  Paperclip,
  Smile,
  X,
  Edit3,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CommentDto, CommentAttachmentDto } from "@/types/api";

interface CardCommentsProps {
  comments: CommentDto[];
  onAddComment: (content: string, attachments?: File[]) => void;
  onReactionToggle: (commentId: string, emoji: string) => void;
  onUpdateComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  currentUser?: any;
}

interface CommentProps {
  comment: CommentDto;
  onReactionToggle: (commentId: string, emoji: string) => void;
  onUpdateComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  currentUser?: any;
}

interface ImageModalProps {
  isOpen: boolean;
  imageUrl: string;
  fileName: string;
  onClose: () => void;
}

function ImageModal({ isOpen, imageUrl, fileName, onClose }: ImageModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="relative max-w-4xl max-h-[90vh] p-4">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-10 p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-70"
        >
          <X className="w-5 h-5" />
        </button>
        <img
          src={imageUrl}
          alt={fileName}
          className="max-w-full max-h-full object-contain rounded-lg"
        />
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded">
          {fileName}
        </div>
      </div>
    </div>
  );
}

function Comment({
  comment,
  onReactionToggle,
  onUpdateComment,
  onDeleteComment,
  currentUser,
}: CommentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [imageModal, setImageModal] = useState<{
    isOpen: boolean;
    imageUrl: string;
    fileName: string;
  }>({
    isOpen: false,
    imageUrl: "",
    fileName: "",
  });

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editContent.trim() && editContent.trim() !== comment.content) {
      onUpdateComment(comment.id, editContent.trim());
    }
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setEditContent(comment.content);
    setIsEditing(false);
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
    setShowDropdown(false);
  };

  const handleConfirmDelete = () => {
    onDeleteComment(comment.id);
    setShowDeleteConfirm(false);
  };

  const handleImageClick = (imageUrl: string, fileName: string) => {
    setImageModal({ isOpen: true, imageUrl, fileName });
  };

  const availableEmojis = ["👍", "❤️", "😊", "🎉", "😮", "😢"];

  return (
    <>
      <div>
        <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
              {comment.user.avatar ? (
                <img
                  src={comment.user.avatar}
                  alt={comment.user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {comment.user.name}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(comment.createdAt).toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {comment.isEdited && (
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      (edited)
                    </span>
                  )}
                </div>

                {/* Actions dropdown for comment owner */}
                {currentUser?.id === comment.userId && (
                  <div className="relative">
                    <button
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded transition-colors"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {showDropdown && (
                      <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg py-1 z-20 min-w-[120px]">
                        <button
                          onClick={() => {
                            setIsEditing(true);
                            setShowDropdown(false);
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={handleDelete}
                          className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Comment content or edit form */}
              {isEditing ? (
                <form onSubmit={handleEditSubmit} className="mb-3">
                  <div className="space-y-2">
                    <Input
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={
                          !editContent.trim() ||
                          editContent.trim() === comment.content
                        }
                      >
                        Save
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleEditCancel}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </form>
              ) : (
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  {comment.content}
                </p>
              )}

              {/* Attachments */}
              {comment.attachments && comment.attachments.length > 0 && (
                <div className="mb-3 space-y-2">
                  {comment.attachments.map(
                    (attachment: CommentAttachmentDto) => (
                      <div
                        key={attachment.id}
                        className="p-2 bg-gray-50 dark:bg-gray-600 rounded border border-gray-200 dark:border-gray-500"
                      >
                        <div className="flex items-center space-x-2 mb-2">
                          {attachment.contentType.startsWith("image/") ? (
                            <FileImage className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <Paperclip className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          )}
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {attachment.fileName}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            ({(attachment.fileSize / 1024 / 1024).toFixed(1)}{" "}
                            MB)
                          </span>
                        </div>

                        {/* Thumbnail for images */}
                        {attachment.contentType.startsWith("image/") &&
                          attachment.thumbnailUrl && (
                            <div className="mt-2">
                              <img
                                src={attachment.thumbnailUrl}
                                alt={attachment.fileName}
                                className="max-w-xs h-32 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() =>
                                  handleImageClick(
                                    attachment.filePath,
                                    attachment.fileName
                                  )
                                }
                              />
                            </div>
                          )}

                        {/* Download link */}
                        <div className="mt-2">
                          <a
                            href={attachment.filePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                          >
                            {attachment.contentType.startsWith("image/")
                              ? "View Full Size"
                              : "Download"}
                          </a>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Reactions */}
              <div className="flex items-center space-x-3 mb-2">
                <div className="flex items-center space-x-1">
                  {(() => {
                    // Group reactions by emoji
                    const reactionGroups = comment.reactions?.reduce(
                      (acc, reaction) => {
                        if (!acc[reaction.emoji]) {
                          acc[reaction.emoji] = {
                            emoji: reaction.emoji,
                            count: 0,
                            userReacted: false,
                            users: [],
                          };
                        }
                        acc[reaction.emoji].count++;
                        acc[reaction.emoji].users.push(reaction.user);
                        if (reaction.userId === currentUser?.id) {
                          acc[reaction.emoji].userReacted = true;
                        }
                        return acc;
                      },
                      {} as Record<
                        string,
                        {
                          emoji: string;
                          count: number;
                          userReacted: boolean;
                          users: any[];
                        }
                      >
                    );

                    return Object.values(reactionGroups || {}).map((group) => (
                      <button
                        key={group.emoji}
                        onClick={() =>
                          onReactionToggle(comment.id, group.emoji)
                        }
                        className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs border transition-colors ${
                          group.userReacted
                            ? "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                            : "bg-gray-50 dark:bg-gray-600 border-gray-200 dark:border-gray-500 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500"
                        }`}
                        title={`${group.users.map((u) => u.name).join(", ")}`}
                      >
                        <span>{group.emoji}</span>
                        <span>{group.count}</span>
                      </button>
                    ));
                  })()}
                </div>

                {/* Add reaction dropdown */}
                <div className="relative group">
                  <button className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded transition-colors">
                    <Smile className="w-4 h-4" />
                  </button>
                  <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg p-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    {availableEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => onReactionToggle(comment.id, emoji)}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      <ImageModal
        isOpen={imageModal.isOpen}
        imageUrl={imageModal.imageUrl}
        fileName={imageModal.fileName}
        onClose={() =>
          setImageModal({ isOpen: false, imageUrl: "", fileName: "" })
        }
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setShowDeleteConfirm(false)}
          />

          {/* Modal */}
          <div className="relative z-10 w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Delete Comment
                </h2>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full">
                  <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 text-center mb-2">
                  Are you sure?
                </h3>

                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  You are about to delete this comment. This action cannot be
                  undone and will permanently remove the comment and all its
                  replies.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Delete Comment
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function CardComments({
  comments,
  onAddComment,
  onReactionToggle,
  onUpdateComment,
  onDeleteComment,
  currentUser,
}: CardCommentsProps) {
  const [newComment, setNewComment] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    onAddComment(
      newComment.trim(),
      attachments.length > 0 ? attachments : undefined
    );
    setNewComment("");
    setAttachments([]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setAttachments([...attachments, ...newFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
        <MessageCircle className="w-5 h-5 mr-2" />
        Comments ({comments.length})
      </h3>

      {/* Add comment form */}
      <form onSubmit={handleAddComment} className="mb-6">
        <div className="flex space-x-3">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            )}
          </div>
          <div className="flex-1">
            <Input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write your comment..."
              className="mb-2"
            />

            {/* File attachments preview */}
            {attachments.length > 0 && (
              <div className="mb-2 space-y-2">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 rounded p-2"
                  >
                    <div className="flex items-center space-x-2">
                      {file.type.startsWith("image/") ? (
                        <FileImage className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Paperclip className="w-4 h-4 text-gray-600" />
                      )}
                      <span className="text-sm font-medium text-gray-900">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({(file.size / 1024 / 1024).toFixed(1)} MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Button type="submit" size="sm" disabled={!newComment.trim()}>
                <Send className="w-4 h-4 mr-1" />
                Comment
              </Button>
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                id="comment-file-input"
                accept="image/*,.pdf,.doc,.docx,.txt"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  document.getElementById("comment-file-input")?.click()
                }
              >
                <Upload className="w-4 h-4 mr-1" />
                Attach
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Comments list */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No comments yet. Be the first to comment!</p>
          </div>
        ) : (
          comments
            .filter((comment) => !comment.parentCommentId) // Only show top-level comments
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            ) // Sort by newest first
            .map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                onReactionToggle={onReactionToggle}
                onUpdateComment={onUpdateComment}
                onDeleteComment={onDeleteComment}
                currentUser={currentUser}
              />
            ))
        )}
      </div>
    </div>
  );
}
