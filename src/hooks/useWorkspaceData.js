import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";

/**
 * Centralizes workspace API fetching and mutations so DashboardLayout and pages
 * stay small, normalized, and easy to maintain.
 */
export function useWorkspaceData() {
  const { currentUser, hasPermission, refreshMe } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = useCallback(async () => {
    try {
      const [projRes, taskRes, teamRes, actRes, notifRes, analyticsRes] =
        await Promise.all([
          apiRequest("/projects"),
          apiRequest("/tasks"),
          apiRequest("/team"),
          apiRequest("/activities"),
          apiRequest("/notifications"),
          apiRequest("/analytics"),
        ]);

      setError("");
      setProjects(projRes.projects || []);
      setTasks(taskRes.tasks || []);
      setTeamMembers(teamRes.members || []);
      setActivities(actRes.activities || []);
      setNotifications(notifRes.notifications || []);
      setUnreadCount(notifRes.unreadCount || 0);
      setAnalytics(analyticsRes || null);
    } catch (err) {
      setError(err.message || "Failed to load workspace data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    Promise.all([
      apiRequest("/projects"),
      apiRequest("/tasks"),
      apiRequest("/team"),
      apiRequest("/activities"),
      apiRequest("/notifications"),
      apiRequest("/analytics"),
    ])
      .then(([projRes, taskRes, teamRes, actRes, notifRes, analyticsRes]) => {
        if (!active) return;
        setError("");
        setProjects(projRes.projects || []);
        setTasks(taskRes.tasks || []);
        setTeamMembers(teamRes.members || []);
        setActivities(actRes.activities || []);
        setNotifications(notifRes.notifications || []);
        setUnreadCount(notifRes.unreadCount || 0);
        setAnalytics(analyticsRes || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load workspace data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const refreshFeedAndStats = useCallback(async () => {
    const [projRes, actRes, notifRes, analyticsRes, teamRes] = await Promise.all([
      apiRequest("/projects"),
      apiRequest("/activities"),
      apiRequest("/notifications"),
      apiRequest("/analytics"),
      apiRequest("/team"),
    ]);
    setProjects(projRes.projects || []);
    setActivities(actRes.activities || []);
    setNotifications(notifRes.notifications || []);
    setUnreadCount(notifRes.unreadCount || 0);
    setAnalytics(analyticsRes || null);
    setTeamMembers(teamRes.members || []);
  }, []);

  const isTaskAssignedToCurrentUser = useCallback(
    (task) => Boolean(currentUser && task.assigneeId === currentUser.id),
    [currentUser]
  );

  const canWorkOnTask = useCallback(
    (task) => {
      if (hasPermission("edit_task")) return true;
      return hasPermission("update_own_task") && isTaskAssignedToCurrentUser(task);
    },
    [hasPermission, isTaskAssignedToCurrentUser]
  );

  const addTask = async (payload) => {
    if (!hasPermission("create_task")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setTasks((prev) => [res.task, ...prev]);
      await refreshFeedAndStats();
      return { ok: true, task: res.task };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const updateTaskProgress = async (taskId, payload) => {
    try {
      const res = await apiRequest(`/tasks/${taskId}/progress`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
      await refreshFeedAndStats();
      return { ok: true, task: res.task };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  };

  const tickTaskCheckbox = async (taskId) => {
    if (!hasPermission("tick_checkbox")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest(`/tasks/${taskId}/tick`, {
        method: "PATCH",
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
      await refreshFeedAndStats();
      return { ok: true, task: res.task };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  };

  const deleteTask = async (taskId) => {
    if (!hasPermission("delete_task")) return { ok: false, error: "Not authorized" };
    try {
      await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      await refreshFeedAndStats();
      return { ok: true };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  };

  const addProject = async (payload) => {
    if (!hasPermission("create_project")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setProjects((prev) => [res.project, ...prev]);
      await refreshFeedAndStats();
      return { ok: true, project: res.project };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const addMember = async (payload) => {
    if (!hasPermission("invite_member")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest("/team", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setTeamMembers((prev) => [...prev, res.member]);
      await refreshFeedAndStats();
      return { ok: true, member: res.member };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const updateMemberRole = async (memberId, accessRole) => {
    if (!hasPermission("manage_roles")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest(`/team/${memberId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ accessRole }),
      });
      setTeamMembers((prev) => prev.map((m) => (m.id === memberId ? res.member : m)));
      if (currentUser?.id === memberId) {
        await refreshMe();
      }
      await refreshFeedAndStats();
      return { ok: true, member: res.member };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const resetMemberPassword = async (memberId, password) => {
    if (!hasPermission("manage_passwords")) return { ok: false, error: "Not authorized" };
    try {
      const res = await apiRequest(`/team/${memberId}/password`, {
        method: "PATCH",
        body: JSON.stringify({ password }),
      });
      await refreshFeedAndStats();
      return { ok: true, email: res.email };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore non-blocking error
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore non-blocking error
    }
  };

  return {
    projects,
    tasks,
    teamMembers,
    activities,
    notifications,
    unreadCount,
    analytics,
    loading,
    error,
    clearError: () => setError(""),
    refreshAll: fetchAll,
    isTaskAssignedToCurrentUser,
    canWorkOnTask,
    addTask,
    updateTaskProgress,
    tickTaskCheckbox,
    deleteTask,
    addProject,
    addMember,
    updateMemberRole,
    resetMemberPassword,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
