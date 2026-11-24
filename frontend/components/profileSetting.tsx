"use client";

import { useEffect, useState } from "react";
import {
  ChevronRight,
  Download,
  KeyRound,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { set_toast } from "@/utils/toast";
import { toast } from "@/components/ui/toast";

type ProfileSettingProps = {
  open: boolean;
  onClose: () => void;
  onEditProfile: () => void;
  initialTwoFactorEnabled: boolean;
  initialRole?: string;
  onSignOut?: () => void;
  onDeleteAccount?: () => void;
  onChangePassword?: (
    currpasword: string,
    password: string,
  ) => Promise<boolean>;
};

export default function ProfileSetting({
  open,
  onClose,
  onEditProfile,
  initialTwoFactorEnabled,
  initialRole,
  onSignOut,
  onDeleteAccount,
  onChangePassword,
}: ProfileSettingProps) {
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(
    initialTwoFactorEnabled,
  );
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [currPassword, setCurrPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [hasOauth, setHasOauth] = useState(false);
  const [deletreq, setDeletreq] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [userRole, setUserRole] = useState(initialRole);

  useEffect(() => {
    setIsTwoFactorEnabled(initialTwoFactorEnabled);
  }, [initialTwoFactorEnabled]);

  useEffect(() => {
    setUserRole(initialRole);
  }, [initialRole]);
  const handleTwoFa = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user/2fa`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );
      const data = await res.json();

      if (!res.ok) {
        set_toast(
          data.message ?? "Unable to update two-factor authentication.",
          0,
        );
        return;
      }

      setIsTwoFactorEnabled(Boolean(data.enable_2fa));
      setUserRole(data.role);
      set_toast(
        data.enable_2fa
          ? "Two-factor authentication enabled."
          : "Two-factor authentication disabled.",
        1,
      );
    } catch (error) {
      set_toast("Unable to connect to the server.", 0);
    }
  };
  useEffect(() => {
    const getOauth = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user/has_0auth`,
          { credentials: "include" },
        );
        const data = await res.json();
        if (!res.ok) {
          set_toast(data.message, 0);
          return;
        }
        setHasOauth(Boolean(data.hasOauth));
      } catch {
        set_toast("Unable to check OAuth status", 0);
      }
    };
    getOauth();
  }, []);
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const handleEditProfile = () => {
    onClose();
    onEditProfile();
  };

  const handleDeleteAccount = async () => {
    onDeleteAccount?.();
    if (!onDeleteAccount) {
      setDeletreq(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/deletereq`,
          { method: "POST", credentials: "include" },
        );

        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(
            data?.message ?? "Failed To Send Request, Please Try Again Later",
          );
        }

        set_toast("Your Request Has Been Sent, Please Check Your Email", 1);
        onSignOut?.();
      } catch (err) {
        set_toast(
          err instanceof Error
            ? err.message
            : "Failed To Send Request, Please Try Again Later",
          0,
        );
      } finally {
        setDeletreq(false);
      }
    }
    setIsDeleteConfirmationOpen(false);
    onClose();
  };

  const request_data = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/request_data`,
      { method: "POST", credentials: "include" },
    );

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.message ?? `Request failed with status ${res.status}`);
    }

    return true;
  };

  const handlePasswordSubmit = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[^A-Za-z0-9\s]/.test(newPassword)
    ) {
      setPasswordError(
        "Use uppercase, lowercase, a number, and a special character.",
      );
      return;
    }

    if (newPassword !== confirmedPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    if (onChangePassword) {
      setPasswordLoading(true);
      const wasSaved = await onChangePassword(currPassword, newPassword);
      if (!wasSaved) {
        setPasswordLoading(false);
        return;
      }

      setPasswordMessage("Your password has been changed.");
      setCurrPassword("");
      setNewPassword("");
      setConfirmedPassword("");
      setPasswordLoading(false);
    }
  };

  const closePasswordForm = () => {
    setIsPasswordFormOpen(false);
    setNewPassword("");
    setCurrPassword("");
    setConfirmedPassword("");
    setPasswordError("");
    setPasswordMessage("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 px-4 py-8 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-3xl border border-(--borders) bg-(--background) shadow-xl">
        <div className="flex items-start justify-between border-b border-(--borders) px-6 py-5">
          <div>
            <h2 className="text-2xl font-semibold text-(--text-primary)">
              Profile Settings
            </h2>
            <p className="mt-1 text-sm text-(--text-caption)">
              Manage your account and privacy preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={
              "rounded-full p-2 text-(--text-caption) transition hover:bg-white hover:text-(--text-primary)"
            }
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2 px-6 py-6">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-(--borders) bg-white p-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-(--primary)" size={20} />
              <div>
                <p className="text-sm font-medium text-(--text-primary)">
                  Two-factor authentication
                </p>
                <p className="mt-1 text-xs text-(--text-caption)">
                  Add an extra layer of security to your account.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              disabled={userRole === "admin" || userRole === "superadmin"}
              onClick={() => handleTwoFa()}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${isTwoFactorEnabled ? "bg-(--primary)" : "bg-slate-300"} ${userRole === "admin" || userRole === "superadmin" ? "cursor-not-allowed" : ""}`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${isTwoFactorEnabled ? "left-6" : "left-1"}`}
              />
            </button>
          </div>

          <SettingAction
            icon={<Pencil size={18} />}
            label="Edit profile"
            onClick={handleEditProfile}
          />
          {isPasswordFormOpen ? (
            <form
              className="space-y-4 rounded-2xl border border-(--borders) bg-white p-4"
              onSubmit={handlePasswordSubmit}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <KeyRound className="text-(--primary)" size={18} />
                  <p className="text-sm font-medium text-(--text-primary)">
                    Change password
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closePasswordForm}
                  className="text-xs font-medium text-(--text-caption) hover:text-(--text-primary)"
                >
                  Cancel
                </button>
              </div>
              <label className="block space-y-2">
                <span className="text-xs font-medium text-(--text-primary)">
                  Current password
                </span>
                <input
                  type="password"
                  value={currPassword}
                  onChange={(event) => setCurrPassword(event.target.value)}
                  className="w-full rounded-xl border border-(--borders) bg-(--background) px-4 py-3 text-sm outline-none focus:border-(--primary) focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-(--text-caption) disabled:placeholder:text-(--text-caption)"
                  placeholder="Enter the Current password"
                  autoComplete="current-password"
                  disabled={hasOauth}
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-medium text-(--text-primary)">
                  New password
                </span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full rounded-xl border border-(--borders) bg-(--background) px-4 py-3 text-sm outline-none focus:border-(--primary) focus:ring-2 focus:ring-emerald-100"
                  placeholder="Enter a new password"
                  autoComplete="new-password"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-medium text-(--text-primary)">
                  Confirm new password
                </span>
                <input
                  type="password"
                  value={confirmedPassword}
                  onChange={(event) => setConfirmedPassword(event.target.value)}
                  className="w-full rounded-xl border border-(--borders) bg-(--background) px-4 py-3 text-sm outline-none focus:border-(--primary) focus:ring-2 focus:ring-emerald-100"
                  placeholder="Repeat your new password"
                  autoComplete="new-password"
                />
              </label>
              <p className="text-xs text-(--text-caption)">
                Use at least 8 characters, one uppercase letter, and one number.
              </p>
              {passwordError && (
                <p className="text-xs text-red-600" role="alert">
                  {passwordError}
                </p>
              )}
              {passwordMessage && (
                <p className="text-xs text-(--primary)" role="status">
                  {passwordMessage}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-(--primary) px-4 py-3 text-sm font-medium text-white transition hover:opacity-95"
              >
                {passwordLoading ? "changing password..." : "Save new password"}
              </button>
            </form>
          ) : (
            <SettingAction
              icon={<KeyRound size={18} />}
              label="Change password"
              onClick={() => setIsPasswordFormOpen(true)}
            />
          )}
          <SettingAction
            icon={<Download size={18} />}
            label="Request my data"
            onClick={() => {
              toast
                .promise(request_data(), {
                  loading: "Sending request...",
                  success:
                    "Your request has been sent. Please check your email.",
                  error: (err) =>
                    err instanceof Error
                      ? err.message
                      : "Failed to send request, please try again later.",
                })
                .catch(() => {});
            }}
          />
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 cursor-pointer"
          >
            <LogOut size={18} />
            Sign out
          </button>
          {userRole !== "superadmin" &&
            (isDeleteConfirmationOpen ? (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
                <div className="flex gap-3">
                  <Trash2 className="mt-0.5 shrink-0 text-red-600" size={18} />
                  <div>
                    <p className="text-sm font-semibold text-red-700">
                      Delete your account?
                    </p>
                    <p className="mt-1 text-xs leading-5 text-red-700/80">
                      This action is permanent. Your profile and account data will
                      be removed after 14 days.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsDeleteConfirmationOpen(false)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-(--text-primary)"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deletreq}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white cursor-pointer"
                      >
                        {deletreq ? "Submitting..." : "Delete account"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <SettingAction
                icon={<Trash2 size={18} />}
                label="Delete account"
                onClick={() => setIsDeleteConfirmationOpen(true)}
                danger
              />
            ))}
        </div>
      </div>
    </div>
  );
}

function SettingAction({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition cursor-pointer hover:bg-white ${danger ? "text-red-600 hover:bg-red-50" : "text-(--text-primary)"}`}
    >
      <span className="flex items-center gap-3">
        <span className={danger ? "text-red-600" : "text-(--primary)"}>
          {icon}
        </span>
        {label}
      </span>
      <ChevronRight
        className={danger ? "text-red-400" : "text-(--text-caption)"}
        size={16}
      />
    </button>
  );
}
