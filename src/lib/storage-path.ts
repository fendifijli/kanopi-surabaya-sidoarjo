/** Photos uploaded by the admin are saved as "storage:<path>"; everything else is a ready URL. */
export const STORAGE_PREFIX = "storage:";
export const PROJECT_BUCKET = "project-photos";

export function storagePath(photo: string): string | null {
  return photo.startsWith(STORAGE_PREFIX) ? photo.slice(STORAGE_PREFIX.length) : null;
}
