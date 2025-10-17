import { TodoEntryList } from "./todo";
import moment from "moment";

class DOMTodoEntry {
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
    if (this.entry.dueDate) {
      const formattedDate = this.entry.dueDate.toLocaleString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      pDueDate.textContent = formattedDate;
    }
    return pDueDate;
  }

  createDoneToggle() {
    const chkDone = document.createElement("input");
    chkDone.type = "checkbox";
    chkDone.checked = this.entry.done;
    return chkDone;
  }


  display(parent) {
    const title = this.createTitle();
    const desc = this.createDesc();
    const dueDate = this.createDueDate();
    const doneToggle = this.createDoneToggle();
    const divEntry = document.createElement("div");

    divEntry.dataset.uuid = this.entry.id;
    divEntry.append(doneToggle, title, desc, dueDate);
    parent.append(divEntry);
  }
}

export class DOMTodoEntryList {
  constructor() {
    this.divList = document.createElement("div");
  }

  addEntryToDOM(entry) {
    const domEntry = new DOMTodoEntry(entry);
    domEntry.display(this.divList);
  }

  display(parent) {
    parent.append(this.divList);
  }
}

export class DOMTodoEntryMaker {
  constructor(domEntryList) {
    this.inpTitle;
    this.inpDesc;
    this.inpDate;
    this.domEntryList = domEntryList;
  }

  createTitleInput() {
    const inpTitle = document.createElement("input");
    const divTitle = document.createElement("div");

    this.inpTitle = inpTitle;
    inpTitle.placeholder = "Title";
    divTitle.classList.add("title-inp");
    divTitle.append(inpTitle);
    return divTitle;
  }

  createDescInput() {
    const inpDesc = document.createElement("input");
    const divDesc = document.createElement("div");

    this.inpDesc = inpDesc;
    inpDesc.placeholder = "Description";
    divDesc.classList.add("desc-inp");
    divDesc.append(inpDesc);
    return divDesc;
  }

  styleAddPropWhenNotEmpty(input, el) {
    const className = "addprop--colorize";
    input.addEventListener("input", () => {
      const hasInput = input.value !== "";
      console.log(input.value);
      if (hasInput) {
        el.classList.add(className);
      } else {
        el.classList.remove(className);
      }
    })
  }

  createDueDateInput() {
    const labelDate = document.createElement("label");
    const inpDate = document.createElement("input");
    const divDate = document.createElement("div");

    this.inpDate = inpDate;
    inpDate.type = "date";
    inpDate.min = moment().format('yyyy-MM-DD');
    labelDate.textContent = "Due: ";
    divDate.append(labelDate, inpDate);
    divDate.classList.add("duedate-inp", "addprop-inps");
    this.styleAddPropWhenNotEmpty(inpDate, divDate);
    return divDate;
  }

  createTodoInputs() {
    const titleInputs = this.createTitleInput();
    const descInputs = this.createDescInput();
    const dueDateInputs = this.createDueDateInput();
    const divInputs = document.createElement("div");

    divInputs.classList.add("todo-inps");
    divInputs.append(titleInputs, descInputs, dueDateInputs);
    return divInputs;
  }

  createSubmit() {
    const btnSubmit = document.createElement("button");
    btnSubmit.textContent = "Submit";
    btnSubmit.classList.add("submit-inp");
    btnSubmit.addEventListener("click", (e) => {
      const title = this.inpTitle.value;
      const desc = this.inpDesc.value;
      const dueDate = this.inpDate.valueAsDate;
      const id = crypto.randomUUID();

      if (!title) {
        alert("Title and description are required.");
        return;
      }

      const entry = TodoEntryList.addNewEntry(id, title, desc, dueDate);
      this.domEntryList.addEntryToDOM(entry);
      this.resetInputs();
    })
    return btnSubmit;
  }

  resetInputs() {
    this.inpTitle.value = "";
    this.inpDesc.value = "";
    this.inpDate.value = null;
    this.inpDate.dispatchEvent(new InputEvent("input"));
  }

  display(parent) {
    const submit = this.createSubmit();
    const divMaker = document.createElement("div");
    const divTodoInps = this.createTodoInputs();

    divMaker.classList.add("entrymaker");
    divMaker.append(divTodoInps, submit);
    parent.append(divMaker);
  }
}

