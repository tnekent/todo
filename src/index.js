import { DOMTodoEntryList, DOMTodoEntryMaker } from "./dom";
import { TodoEntryList } from "./todo";
import "./reset.css";
import "./todo.css";

const domEntryList = new DOMTodoEntryList();
const entrymaker = new DOMTodoEntryMaker(domEntryList);
entrymaker.display(document.body);

const entry = TodoEntryList.addNewEntry(crypto.randomUUID(), "buy food", "no sweets", new Date());
const entry2 = TodoEntryList.addNewEntry(crypto.randomUUID(), "sleep", "", new Date(2026, 7, 20));
domEntryList.addEntryToDOM(entry, "0ededade-8f39-4fd4-bf1b-23f7cd57507f");
domEntryList.addEntryToDOM(entry2, "11dcb05b-53f9-4918-8c97-e21256a85660");
domEntryList.display(document.body);
