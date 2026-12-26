export type SectionId = "today" | "calendar" | "notes" | "tasks";

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  dueDate: string | null;
  createdAt: string;
}
