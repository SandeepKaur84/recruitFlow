import React, { useState } from "react";
import { Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import Modal from "./Modal";
import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
import { Field, baseInputClass } from "./FormFields";
import { btn } from "./ui";

/** Lets any signed-in user update their name and (for candidates) skills. */
const ProfileModal = ({ onClose }) => {
  const { user, role, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [skills, setSkills] = useState(user?.skills || []);
  const [skillDraft, setSkillDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addSkill = () => {
    const parts = skillDraft.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    setSkills((prev) => [...new Set([...prev, ...parts])]);
    setSkillDraft("");
  };

  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name should have at least 2 characters.");
      return;
    }
    try {
      setSaving(true);
      const pending = skillDraft.split(",").map((s) => s.trim()).filter(Boolean);
      const allSkills = [...new Set([...skills, ...pending])];
      const res = await api.patch("/users/profile/me", { name: name.trim(), skills: allSkills });
      const updated = res?.data?.user;
      setUser(updated ? { ...user, ...updated } : { ...user, name: name.trim(), skills: allSkills });
      toast.success("Profile updated.");
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} title="My profile" description="This is how recruiters and admins see you.">
      <div className="mb-6 flex items-center gap-4 rounded-xl bg-gray-50 p-4">
        <Avatar name={name || user?.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900">{name || user?.name}</p>
          <p className="truncate text-sm text-gray-500">{user?.email}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <StatusBadge status={role} />
            {role === "user" && <StatusBadge status={user?.isCurrentlyHired ? "hired" : "available"} />}
          </div>
        </div>
      </div>

      <form onSubmit={save} className="space-y-5">
        <Field label="Full name" required error={error}>
          <input
            className={baseInputClass}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />
        </Field>

        {role === "user" && (
          <Field label="Skills" hint="Recruiters search candidates by skill. Press Enter or comma to add.">
            <div className="flex gap-2">
              <input
                className={baseInputClass}
                placeholder="e.g. React, Node.js"
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <button type="button" onClick={addSkill} className={btn.secondary}>
                Add
              </button>
            </div>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {skills.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1 rounded-md bg-orange-50 py-1 pl-2.5 pr-1 text-sm font-medium text-orange-800">
                    {s}
                    <button
                      type="button"
                      aria-label={`Remove ${s}`}
                      onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
                      className="flex h-5 w-5 items-center justify-center rounded hover:bg-orange-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="pt-1 text-sm text-amber-700">You haven't added any skills yet.</p>
            )}
          </Field>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={btn.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btn.primary}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProfileModal;
