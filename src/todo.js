const PRIORITY = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
}

class TodoEntry {
  constructor(title, desc, dueDate) {
    this.title = title;
    this.desc = desc;
    this.dueDate = dueDate;
    this.done = false;
  }
}

export const TodoEntryList = {
  entries: new Map(),
  addNewEntry(id, ...data) {
    const entry = new TodoEntry(...data);
    this.entries.set(id, entry);
    return entry;
  },
  removeEntry(id) {
    this.entries.delete(id);
  }
}
