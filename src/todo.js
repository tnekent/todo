const PRIORITY = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
}

export class TodoEntry {
  constructor({ title, desc, dueDate, done = false, createDate }) {
    this.title = title;
    this.desc = desc;
    this.dueDate = dueDate ? new Date(dueDate) : null;
    this.done = done;
    this.createDate = createDate || Date.now();
  }

  toJSONString() {
    const obj = Object.create(null);
    for (const [k, v] of Object.entries(this)) {
      obj[k] = v;
    }
    return JSON.stringify(obj);
  }

  static fromJSON(entryJSON) {
    const entryData = JSON.parse(entryJSON);
    return new this(entryData);
  }
}

export class TodoProject {
  constructor(name, color) {
    this.name = name;
    this.color = color;
    this.entries = new Map();
  }

  addNewEntry(id, entry) {
    this.entries.set(id, entry);
    return entry;
  }

  removeEntry(id) {
    this.entries.delete(id);
  }

  popEntry(id) {
    const entry = this.entries.get(id);
    this.removeEntry(id);
    return entry;
  }

  changeEntry(id, data) {
    const entry = this.entries.get(id);
    for (const [k, v] of Object.entries(data)) {
      entry[k] = v;
    }
    return entry;
  }

  getAllEntryIDs() {
    return Array.from(this.entries.keys());
  }
}
