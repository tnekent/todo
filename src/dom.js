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

export class DOMTodoEntryMaker {
  constructor() {

  }

  createTitleInput() {
    const labelTitle = document.createElement("label");
    const inpTitle = document.createElement("input");
    const divTitle = document.createElement("div");

    labelTitle.textContent = "Title: ";
    divTitle.append(labelTitle, inpTitle);
    return divTitle;
  }

  createDescInput() {
    const labelDesc = document.createElement("label");
    const inpDesc = document.createElement("input");
    const divDesc = document.createElement("div");

    labelDesc.textContent = "Description: ";
    divDesc.append(labelDesc, inpDesc);
    return divDesc;
  }

  createDueDateInput() {
    const labelDate = document.createElement("label");
    const inpDate = document.createElement("input");
    const divDate = document.createElement("div");

    inpDate.type = "date";
    labelDate.textContent = "Due Date: ";
    divDate.append(labelDate, inpDate);
    return divDate;
  }

  createSubmit() {
    const btnSubmit = document.createElement("button");
    btnSubmit.textContent = "Submit";
    return btnSubmit;
  }

  display(parent) {
    const titleInputs = this.createTitleInput();
    const descInputs = this.createDescInput();
    const dueDateInputs = this.createDueDateInput();
    const submit = this.createSubmit();
    const divInputs = document.createElement("div");

    divInputs.append(titleInputs, descInputs, dueDateInputs, submit);
    parent.append(divInputs);
  }
}
