import { DOMTodoEntryList, DOMTodoEntryMaker, DOMProjectFilter } from "./dom";
import "./reset.css";
import "./todo.css";

const domEntryList = new DOMTodoEntryList();
const entrymaker = new DOMTodoEntryMaker(domEntryList);
const projectFilter = new DOMProjectFilter(domEntryList);

entrymaker.display(document.body);
domEntryList.display(document.body);
projectFilter.display(document.body);
