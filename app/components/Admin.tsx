"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
  ArrowDownToLine,
  Boxes,
  Check,
  CirclePlus,
  FileCode2,
  ImagePlus,
  Layers3,
  Loader2,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { deleteApp } from "@/hooks/actions";
import { persist, pickedFiles } from "@/hooks/persist";
import FeaturedPicker from "./FeaturedPicker";
import AdultPicker from "./AdultPicker";

type AppStatus = "Published" | "Draft";

type AppImage = {
  id: string;
  name: string;
  src: string;
};

type AppDraft = {
  name: string;
  downloadUrl: string;
  verificationUrl: string;
  description: string;
  category: string;
  status: AppStatus;
  iconSrc: string;
  screenshots: AppImage[];
};

type AppItem = AppDraft & {
  id: string;
  downloads: number;
};

type AdminDashboardClientProps = {
  logoutAction: (formData: FormData) => void | Promise<void>;
  initialApps: AppItem[];
};

const emptyDraft = (): AppDraft => ({
  name: "",
  downloadUrl: "",
  verificationUrl: "",
  description: "",
  category: "Utilities",
  status: "Draft",
  iconSrc: "",
  screenshots: [],
});

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const makeImagePreview = (file: File): AppImage => {
  const src = URL.createObjectURL(file);
  pickedFiles.set(src, file);
  return { id: makeId(), name: file.name, src };
};

const formatDownloads = (count: number) => {
  if (count === 0) return "—";
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count);
};

type ScreenshotPickerProps = {
  id: string;
  images: AppImage[];
  onAdd: (files: File[]) => void;
  onRemove: (imageId: string) => void;
};

function ScreenshotPicker({
  id,
  images,
  onAdd,
  onRemove,
}: ScreenshotPickerProps) {
  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.currentTarget.files ?? []).filter(
      (file) => file.type.startsWith("image/"),
    );
    if (selectedFiles.length) onAdd(selectedFiles);
    event.currentTarget.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-semibold">
          Showcase screenshots
        </label>
        <span className="text-[10px] text-muted-foreground">
          {images.length} selected
        </span>
      </div>
      <label
        htmlFor={id}
        className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/60"
      >
        <span className="grid size-8 place-items-center rounded-lg bg-background text-muted-foreground">
          <ImagePlus size={16} />
        </span>
        <span className="text-[11px] font-semibold">
          Choose images to upload
        </span>
        <span className="text-[10px] text-muted-foreground">
          PNG, JPG, or WEBP
        </span>
      </label>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={handleFiles}
      />
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="group relative aspect-4/3 overflow-hidden rounded-lg border border-border bg-muted"
            >
              <img
                src={image.src}
                alt={image.name}
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(image.id)}
                aria-label={`Remove ${image.name}`}
                className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
              >
                <X size={14} />
              </button>
              <span className="absolute inset-x-0 bottom-0 truncate bg-background/85 px-2 py-1 text-[9px] text-foreground backdrop-blur">
                {image.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AppIcon({
  app,
  size = "normal",
}: {
  app: AppDraft;
  size?: "normal" | "large";
}) {
  const sizeClass =
    size === "large"
      ? "size-16 rounded-2xl text-lg"
      : "size-12 rounded-2xl text-sm";
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden bg-foreground font-extrabold text-background ${sizeClass}`}
    >
      {app.iconSrc ? (
        <img
          src={app.iconSrc}
          alt={`${app.name} icon`}
          className="size-full object-cover"
        />
      ) : (
        app.name.trim().slice(0, 2).toUpperCase() || "APP"
      )}
    </div>
  );
}

export default function AdminDashboardClient({
  logoutAction,
  initialApps,
}: AdminDashboardClientProps) {
  const [apps, setApps] = useState<AppItem[]>(initialApps);
  const [newDraft, setNewDraft] = useState<AppDraft>(emptyDraft);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<AppDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppItem | null>(null);
  const [newAppError, setNewAppError] = useState("");
  const [editError, setEditError] = useState("");
  const [newIconFile, setNewIconFile] = useState<AppImage | null>(null);
  const [editIconFile, setEditIconFile] = useState<AppImage | null>(null);

  const [busy, setBusy] = useState(false);

  const filteredApps = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return apps;
    return apps.filter((app) =>
      [
        app.name,
        app.id,
        app.category,
        app.description,
        app.status,
        app.downloadUrl,
        app.verificationUrl,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [apps, searchQuery]);

  const publishedCount = apps.filter(
    (app) => app.status === "Published",
  ).length;
  const draftCount = apps.filter((app) => app.status === "Draft").length;
  const totalDownloads = apps.reduce((total, app) => total + app.downloads, 0);

  useEffect(() => {
    if (!editingAppId && !deleteTarget) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditingAppId(null);
        setEditDraft(null);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [editingAppId, deleteTarget]);

  const addScreenshots = (files: File[]) => {
    setNewDraft((current) => ({
      ...current,
      screenshots: [...current.screenshots, ...files.map(makeImagePreview)],
    }));
  };

  const removeNewScreenshot = (imageId: string) => {
    setNewDraft((current) => {
      const removed = current.screenshots.find((image) => image.id === imageId);
      if (removed?.src.startsWith("blob:")) URL.revokeObjectURL(removed.src);
      return {
        ...current,
        screenshots: current.screenshots.filter(
          (image) => image.id !== imageId,
        ),
      };
    });
  };

  const removeEditScreenshot = (imageId: string) => {
    setEditDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        screenshots: current.screenshots.filter(
          (image) => image.id !== imageId,
        ),
      };
    });
  };

  const handleNewIcon = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file?.type.startsWith("image/")) {
      if (newIconFile?.src.startsWith("blob:"))
        URL.revokeObjectURL(newIconFile.src);
      const preview = makeImagePreview(file);
      setNewIconFile(preview);
      setNewDraft((current) => ({ ...current, iconSrc: preview.src }));
    }
    event.currentTarget.value = "";
  };

  const handleEditIcon = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file?.type.startsWith("image/")) {
      if (editIconFile?.src.startsWith("blob:"))
        URL.revokeObjectURL(editIconFile.src);
      const preview = makeImagePreview(file);
      setEditIconFile(preview);
      setEditDraft((current) =>
        current ? { ...current, iconSrc: preview.src } : current,
      );
    }
    event.currentTarget.value = "";
  };

  const handleAddApp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNewAppError("");
    try {
      const result = await persist(null, newDraft);
      if (!result.app) return setNewAppError(result.error ?? "Could not save.");
      const saved = result.app;
      setApps((current) => [saved, ...current]);
      setNewDraft(emptyDraft());
      setNewIconFile(null);
    } catch {
      setNewAppError("Could not save. Check your connection and sign-in.");
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (app: AppItem) => {
    setEditingAppId(app.id);
    setEditDraft({
      name: app.name,
      downloadUrl: app.downloadUrl,
      verificationUrl: app.verificationUrl,
      description: app.description,
      category: app.category,
      status: app.status,
      iconSrc: app.iconSrc,
      screenshots: [...app.screenshots],
    });
    setEditIconFile(null);
    setEditError("");
  };

  const closeEdit = () => {
    setEditingAppId(null);
    setEditDraft(null);
    setEditIconFile(null);
    setEditError("");
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !editingAppId || !editDraft) return;
    setBusy(true);
    setEditError("");
    try {
      const result = await persist(editingAppId, editDraft);
      if (!result.app) return setEditError(result.error ?? "Could not save.");
      const saved = result.app;
      setApps((current) => current.map((app) => (app.id === saved.id ? saved : app)));
      closeEdit();
    } catch {
      setEditError("Could not save. Check your connection and sign-in.");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (busy || !deleteTarget) return;
    setBusy(true);
    try {
      const result = await deleteApp(deleteTarget.id);
      if (result.error) return window.alert(result.error);
      setApps((current) => current.filter((app) => app.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      window.alert("Could not delete. Check your connection and sign-in.");
    } finally {
      setBusy(false);
    }
  };

  const removeNewIcon = () => {
    if (newIconFile?.src.startsWith("blob:"))
      URL.revokeObjectURL(newIconFile.src);
    setNewIconFile(null);
    setNewDraft((current) => ({ ...current, iconSrc: "" }));
  };

  const removeEditIcon = () => {
    if (editIconFile?.src.startsWith("blob:"))
      URL.revokeObjectURL(editIconFile.src);
    setEditIconFile(null);
    setEditDraft((current) =>
      current ? { ...current, iconSrc: "" } : current,
    );
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-foreground text-background">
              <FileCode2 size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight">
                CodexHub <span className="text-muted-foreground">/ Admin</span>
              </p>
              <p className="hidden text-[10px] font-semibold tracking-[.14em] text-muted-foreground sm:block">
                APP CONTROL CENTER
              </p>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold transition-colors hover:bg-muted"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <section className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-bold tracking-[.16em] text-muted-foreground">
              <ShieldCheck size={13} className="text-primary" /> ADMIN WORKSPACE
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              App management<span className="text-primary">.</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Add, edit, and manage your CodexHub marketplace listings.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" /> Admin session
            active
          </div>
        </section>
        <FeaturedPicker apps={apps} />
        <AdultPicker apps={apps} />
        <section
          aria-label="App statistics"
          className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-4 sm:gap-4"
        >
          <StatCard
            icon={<Boxes size={16} />}
            label="Total apps"
            value={apps.length.toString().padStart(2, "0")}
            detail="In your collection"
          />
          <StatCard
            icon={<Check size={16} />}
            label="Published"
            value={publishedCount.toString().padStart(2, "0")}
            detail="Visible in marketplace"
          />
          <StatCard
            icon={<Layers3 size={16} />}
            label="Drafts"
            value={draftCount.toString().padStart(2, "0")}
            detail="Not published yet"
          />
          <StatCard
            icon={<ArrowDownToLine size={16} />}
            label="Downloads"
            value={formatDownloads(totalDownloads)}
            detail="Across all apps"
          />
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-8">
          <section className="min-w-0 rounded-2xl border border-border bg-card">
            <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <h2 className="text-base font-bold tracking-tight">
                  Your apps{" "}
                  <span className="ml-1 text-xs font-medium text-muted-foreground">
                    ({filteredApps.length})
                  </span>
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Edit details, screenshots, and marketplace status.
                </p>
              </div>
              <div className="relative w-full sm:max-w-56">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  type="search"
                  aria-label="Search apps"
                  placeholder="Search apps"
                  className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/15"
                />
              </div>
            </div>

            <div className="space-y-3 p-3 sm:p-4">
              {filteredApps.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center">
                  <Search size={20} className="mx-auto text-muted-foreground" />
                  <p className="mt-3 text-sm font-semibold">No matching apps</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try another name, app ID, category, or status.
                  </p>
                </div>
              ) : (
                filteredApps.map((app) => (
                  <article
                    key={app.id}
                    className="rounded-xl border border-border bg-background p-4 transition-colors hover:bg-muted/30 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <AppIcon app={app} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-bold">
                              {app.name}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${app.status === "Published" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
                            >
                              <span
                                className={`size-1.5 rounded-full ${app.status === "Published" ? "bg-primary" : "bg-muted-foreground/60"}`}
                              />
                              {app.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            {app.description || "No description provided."}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                            <span>{app.category}</span>
                            <span className="text-border">/</span>
                            <a
                              href={`/apps/${app.id}`}
                              className="font-medium text-primary hover:underline"
                            >
                              Detail: /apps/{app.id}
                            </a>
                            <span className="text-border">/</span>
                            <span>
                              {formatDownloads(app.downloads)} downloads
                            </span>
                          </div>
                          {(app.downloadUrl || app.verificationUrl) && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {app.downloadUrl && (
                                <a
                                  href={app.downloadUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-md border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                  Download URL
                                </a>
                              )}
                              {app.verificationUrl && (
                                <a
                                  href={app.verificationUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-md border border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                  Verification URL
                                </a>
                              )}
                            </div>
                          )}
                          {app.screenshots.length > 0 && (
                            <div className="mt-3 flex gap-2">
                              {app.screenshots.slice(0, 4).map((image) => (
                                <img
                                  key={image.id}
                                  src={image.src}
                                  alt={image.name}
                                  className="size-12 rounded-lg border border-border object-cover"
                                />
                              ))}
                              {app.screenshots.length > 4 && (
                                <span className="grid size-12 place-items-center rounded-lg border border-border bg-muted text-[10px] font-semibold">
                                  +{app.screenshots.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 sm:pl-3">
                        <button
                          type="button"
                          onClick={() => openEdit(app)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold transition-colors hover:bg-muted sm:flex-none"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          aria-label={`Delete ${app.name}`}
                          className="grid size-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <aside className="rounded-2xl border border-border bg-card p-4 sm:p-5 lg:sticky lg:top-24">
            <div className="mb-5 flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground text-background">
                <CirclePlus size={18} />
              </span>
              <div>
                <h2 className="text-base font-bold tracking-tight">
                  Add a new app
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Create a listing and add its showcase images.
                </p>
              </div>
            </div>
            <form onSubmit={handleAddApp} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="new-app-name" className="text-xs font-semibold">
                  App name
                </label>
                <input
                  id="new-app-name"
                  required
                  value={newDraft.name}
                  onChange={(event) =>
                    setNewDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. StreamKit"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-app-download-url"
                  className="text-xs font-semibold"
                >
                  Download URL
                </label>
                <input
                  id="new-app-download-url"
                  name="downloadUrl"
                  type="url"
                  required
                  value={newDraft.downloadUrl}
                  onChange={(event) =>
                    setNewDraft((current) => ({
                      ...current,
                      downloadUrl: event.target.value,
                    }))
                  }
                  placeholder="https://example.com/download/app"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-app-verification-url"
                  className="text-xs font-semibold"
                >
                  Verification URL
                </label>
                <input
                  id="new-app-verification-url"
                  name="verificationUrl"
                  type="url"
                  value={newDraft.verificationUrl}
                  onChange={(event) =>
                    setNewDraft((current) => ({
                      ...current,
                      verificationUrl: event.target.value,
                    }))
                  }
                  placeholder="https://example.com/file-checker"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                />
                <p className="text-[10px] leading-4 text-muted-foreground">
                  Destination for the app’s file-checker link.
                </p>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-app-description"
                  className="text-xs font-semibold"
                >
                  Short description
                </label>
                <textarea
                  id="new-app-description"
                  value={newDraft.description}
                  onChange={(event) =>
                    setNewDraft((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="What does your app help people do?"
                  className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-xs leading-5 outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-app-category"
                    className="text-xs font-semibold"
                  >
                    Category
                  </label>
                  <select
                    id="new-app-category"
                    value={newDraft.category}
                    onChange={(event) =>
                      setNewDraft((current) => ({
                        ...current,
                        category: event.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  >
                    <option>Streaming</option>
                    <option>Social tools</option>
                    <option>Video tools</option>
                    <option>Utilities</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-app-status"
                    className="text-xs font-semibold"
                  >
                    Status
                  </label>
                  <select
                    id="new-app-status"
                    value={newDraft.status}
                    onChange={(event) =>
                      setNewDraft((current) => ({
                        ...current,
                        status: event.target.value as AppStatus,
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  >
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-semibold">App icon</span>
                <div className="flex items-center gap-3">
                  <AppIcon
                    app={{
                      ...newDraft,
                      iconSrc: newIconFile?.src ?? newDraft.iconSrc,
                    }}
                  />
                  <label
                    htmlFor="new-app-icon"
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-semibold transition-colors hover:bg-muted"
                  >
                    <Upload size={13} /> Upload icon
                  </label>
                  <input
                    id="new-app-icon"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleNewIcon}
                  />
                  {newIconFile && (
                    <button
                      type="button"
                      onClick={removeNewIcon}
                      className="text-[10px] font-semibold text-muted-foreground hover:text-destructive"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <ScreenshotPicker
                id="new-app-screenshots"
                images={newDraft.screenshots}
                onAdd={addScreenshots}
                onRemove={removeNewScreenshot}
              />
              {newAppError && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {newAppError}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="disabled:opacity-60 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {busy ? <Loader2 size={15} className="animate-spin" /> : <CirclePlus size={15} />}
                {busy ? "Adding..." : "Add app"}
              </button>
            </form>
            <p className="mt-4 text-[10px] leading-4 text-muted-foreground">
              Changes are saved to your database.
            </p>
          </aside>
        </div>
      </div>

      {editingAppId && editDraft && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEdit();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-app-title"
            className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-[10px] font-bold tracking-[.16em] text-primary">
                  APP SETTINGS
                </p>
                <h2
                  id="edit-app-title"
                  className="text-xl font-extrabold tracking-tight"
                >
                  Edit {editDraft.name || "app"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Update listing details and manage showcase images.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                aria-label="Close edit dialog"
                className="grid size-9 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-5">
              <div className="flex items-center gap-3">
                <AppIcon
                  app={{
                    ...editDraft,
                    iconSrc: editIconFile?.src ?? editDraft.iconSrc,
                  }}
                  size="large"
                />
                <div>
                  <p className="text-xs font-semibold">App icon</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="edit-app-icon"
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 text-[11px] font-semibold transition-colors hover:bg-muted"
                    >
                      <Upload size={12} /> Replace icon
                    </label>
                    <input
                      id="edit-app-icon"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleEditIcon}
                    />
                    {(editDraft.iconSrc || editIconFile) && (
                      <button
                        type="button"
                        onClick={removeEditIcon}
                        className="text-[11px] font-semibold text-muted-foreground hover:text-destructive"
                      >
                        Remove icon
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-app-name"
                    className="text-xs font-semibold"
                  >
                    App name
                  </label>
                  <input
                    id="edit-app-name"
                    required
                    value={editDraft.name}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? { ...current, name: event.target.value }
                          : current,
                      )
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-app-download-url"
                    className="text-xs font-semibold"
                  >
                    Download URL
                  </label>
                  <input
                    id="edit-app-download-url"
                    type="url"
                    required
                    value={editDraft.downloadUrl}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? { ...current, downloadUrl: event.target.value }
                          : current,
                      )
                    }
                    placeholder="https://example.com/download/app"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-app-verification-url"
                    className="text-xs font-semibold"
                  >
                    Verification URL
                  </label>
                  <input
                    id="edit-app-verification-url"
                    type="url"
                    value={editDraft.verificationUrl}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? { ...current, verificationUrl: event.target.value }
                          : current,
                      )
                    }
                    placeholder="https://example.com/file-checker"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="edit-app-description"
                    className="text-xs font-semibold"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-app-description"
                    rows={3}
                    value={editDraft.description}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? { ...current, description: event.target.value }
                          : current,
                      )
                    }
                    className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-xs leading-5 outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-app-category"
                    className="text-xs font-semibold"
                  >
                    Category
                  </label>
                  <select
                    id="edit-app-category"
                    value={editDraft.category}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? { ...current, category: event.target.value }
                          : current,
                      )
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  >
                    <option>Streaming</option>
                    <option>Social tools</option>
                    <option>Video tools</option>
                    <option>Utilities</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-app-status"
                    className="text-xs font-semibold"
                  >
                    Status
                  </label>
                  <select
                    id="edit-app-status"
                    value={editDraft.status}
                    onChange={(event) =>
                      setEditDraft((current) =>
                        current
                          ? {
                              ...current,
                              status: event.target.value as AppStatus,
                            }
                          : current,
                      )
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-4 focus:ring-ring/15"
                  >
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </div>
              </div>
              <ScreenshotPicker
                id="edit-app-screenshots"
                images={editDraft.screenshots}
                onAdd={(files) =>
                  setEditDraft((current) =>
                    current
                      ? {
                          ...current,
                          screenshots: [
                            ...current.screenshots,
                            ...files.map(makeImagePreview),
                          ],
                        }
                      : current,
                  )
                }
                onRemove={removeEditScreenshot}
              />
              {editError && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {editError}
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEdit}
                  className="h-10 rounded-xl border border-border px-4 text-xs font-semibold transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="disabled:opacity-60 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background transition-opacity hover:opacity-90"
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  {busy ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteTarget(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-app-title"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-4 grid size-11 place-items-center rounded-xl bg-destructive/10 text-destructive">
              <Trash2 size={19} />
            </div>
            <h2 id="delete-app-title" className="text-lg font-extrabold">
              Delete {deleteTarget.name}?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This permanently deletes the app and its images.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-xl border border-border px-4 text-xs font-semibold transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busy}
                className="h-10 rounded-xl bg-destructive px-4 text-xs font-bold text-destructive-foreground transition-opacity hover:opacity-90"
              >
                {busy ? "Deleting..." : "Delete app"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-medium">{label}</span>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{detail}</p>
    </div>
  );
}
