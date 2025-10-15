const PRIORITY = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3
}

export class TodoEntry {
  constructor(title, desc, dueDate) {
    this.title = title;
    this.desc = desc;
    this.dueDate = dueDate;
  }
}
