export class DOMTodoEntry {
  constructor(entry) {
    this.entry = entry;
  }

  createTitle() {
    const pTitle = document.createElement("p");
    pTitle.textContent = this.entry.title;
    return pTitle;
  }

  createDesc() {
    const pDesc = document.createElement("p");
    pDesc.textContent = this.entry.desc;
    return pDesc;
  }

  createDueDate() {
    const pDueDate = document.createElement("p");
    const formattedDate = this.entry.dueDate.toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    pDueDate.textContent = formattedDate;
    return pDueDate;
  }

  display(parent) {
    const title = this.createTitle();
    const desc = this.createDesc();
    const dueDate = this.createDueDate();
    const divEntry = document.createElement("div");

    divEntry.append(title, desc, dueDate);
    parent.append(divEntry);
  }
}

