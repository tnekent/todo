const PRIORITY = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
}

class TodoEntry {
  constructor({ title, desc, dueDate, done = false }) {
    this.title = title;
    this.desc = desc;
    this.dueDate = dueDate ? new Date(dueDate) : null;
    this.done = done;
  }

  toJSONString() {
    const obj = Object.create(null);
    for (const [k, v] of Object.entries(this)) {
      obj[k] = v;
    }
    return JSON.stringify(obj);
  }

  static fromJSON(entryJSON) {
    const entryObj = JSON.parse(entryJSON);
    const { title, desc, dueDate, done } = entryObj;
    return new this(title, desc, dueDate, done);
  }
}

export const TodoEntryList = {
  entries: new Map(),
  addNewEntry(id, data) {
    const entry = new TodoEntry(data);
    this.entries.set(id, entry);
    return entry;
  },
  removeEntry(id) {
    this.entries.delete(id);
  },
  changeEntry(id, data) {
    const entry = this.entries.get(id)
    for (const [k, v] of Object.entries(data)) {
      entry[k] = v;
    }
    return entry;
  }
}
